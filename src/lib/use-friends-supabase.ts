"use client";

/**
 * Supabase implementation of useFriendships + the friendship mutations.
 * Delegated to from use-friends.ts when useSupabaseBackend is on.
 */

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { getSupabase } from "./supabase";
import { subscribeQuery, tsToIso, nowIso } from "./supabase-helpers";
import { useAuth } from "./store";
import {
  friendshipId,
  type Friendship,
  type FriendshipStatus,
  type UseFriendshipsResult,
} from "./use-friends";

interface FriendshipRow {
  id: string;
  participant_ids: string[];
  requester_id: string;
  recipient_id: string;
  status: string;
  created_at: string | null;
  accepted_at: string | null;
}

function rowToFriendship(r: FriendshipRow): Friendship {
  return {
    id: r.id,
    participantIds: r.participant_ids ?? [],
    requesterId: r.requester_id,
    recipientId: r.recipient_id,
    status: r.status as FriendshipStatus,
    createdAt: tsToIso(r.created_at) || nowIso(),
    acceptedAt: r.accepted_at ? tsToIso(r.accepted_at) : undefined,
  };
}

/**
 * One friendships subscription per signed-in user. MemberRow mounts
 * useRelationship + useFriendIdSet for every visible member, and each of
 * those used to call useFriendships — 1,000+ REST polls on desktop.
 */
type FriendshipsSnap = {
  userId: string | null;
  friendships: Friendship[];
  loading: boolean;
  error: string | null;
};

const EMPTY_FRIENDSHIPS: FriendshipsSnap = {
  userId: null,
  friendships: [],
  loading: false,
  error: null,
};

let friendshipsSnap: FriendshipsSnap = EMPTY_FRIENDSHIPS;
let friendshipsUnsub: (() => void) | null = null;
let friendshipsListeners = 0;
const friendshipsSubs = new Set<() => void>();

function emitFriendships() {
  for (const listener of friendshipsSubs) listener();
}

function stopFriendshipsQuery() {
  friendshipsUnsub?.();
  friendshipsUnsub = null;
}

function startFriendshipsQuery(userId: string) {
  if (friendshipsSnap.userId === userId && friendshipsUnsub) return;
  stopFriendshipsQuery();
  friendshipsSnap = {
    userId,
    friendships: [],
    loading: true,
    error: null,
  };
  emitFriendships();
  friendshipsUnsub = subscribeQuery<FriendshipRow>(
    "friendships",
    (sb) =>
      sb.from("friendships").select("*").contains("participant_ids", [userId]),
    (rows) => {
      friendshipsSnap = {
        userId,
        friendships: rows.map(rowToFriendship),
        loading: false,
        error: null,
      };
      emitFriendships();
    },
    (msg) => {
      friendshipsSnap = {
        ...friendshipsSnap,
        userId,
        loading: false,
        error: msg,
      };
      emitFriendships();
    },
  );
}

function subscribeFriendships(onStoreChange: () => void): () => void {
  friendshipsSubs.add(onStoreChange);
  friendshipsListeners += 1;
  const userId = friendshipsSnap.userId;
  if (userId) startFriendshipsQuery(userId);
  return () => {
    friendshipsSubs.delete(onStoreChange);
    friendshipsListeners -= 1;
    if (friendshipsListeners <= 0) {
      friendshipsListeners = 0;
      stopFriendshipsQuery();
    }
  };
}

function getFriendshipsSnap(): FriendshipsSnap {
  return friendshipsSnap;
}

function getServerFriendshipsSnap(): FriendshipsSnap {
  return EMPTY_FRIENDSHIPS;
}

export function useFriendshipsSupabase(): UseFriendshipsResult {
  const userId = useAuth((s) => s.user?.id) ?? null;
  const snap = useSyncExternalStore(
    subscribeFriendships,
    getFriendshipsSnap,
    getServerFriendshipsSnap,
  );

  useEffect(() => {
    if (!userId) {
      stopFriendshipsQuery();
      friendshipsSnap = EMPTY_FRIENDSHIPS;
      emitFriendships();
      return;
    }
    startFriendshipsQuery(userId);
  }, [userId]);

  const friendships =
    snap.userId === userId ? snap.friendships : EMPTY_FRIENDSHIPS.friendships;
  const loading = Boolean(userId) && (snap.userId !== userId || snap.loading);
  const error = snap.userId === userId ? snap.error : null;

  const buckets = useMemo(() => {
    const friends: Friendship[] = [];
    const incomingRequests: Friendship[] = [];
    const outgoingRequests: Friendship[] = [];
    for (const f of friendships) {
      if (f.status === "accepted") friends.push(f);
      else if (f.status === "pending") {
        if (f.recipientId === userId) incomingRequests.push(f);
        else outgoingRequests.push(f);
      }
    }
    incomingRequests.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    outgoingRequests.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    friends.sort((a, b) =>
      (b.acceptedAt ?? b.createdAt).localeCompare(a.acceptedAt ?? a.createdAt),
    );
    return { friends, incomingRequests, outgoingRequests };
  }, [friendships, userId]);

  return {
    friendships,
    friends: buckets.friends,
    incomingRequests: buckets.incomingRequests,
    outgoingRequests: buckets.outgoingRequests,
    loading,
    error,
    isFirebase: true,
  };
}

export async function sendFriendRequestSupabase(
  currentUserId: string,
  otherUserId: string,
): Promise<{ ok: boolean; status?: FriendshipStatus; error?: string }> {
  if (currentUserId === otherUserId) {
    return { ok: false, error: "You can't friend yourself." };
  }
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "Supabase unavailable." };
  const fid = friendshipId(currentUserId, otherUserId);
  try {
    const { data: existing } = await sb
      .from("friendships")
      .select("*")
      .eq("id", fid)
      .maybeSingle();
    if (existing) {
      const row = existing as FriendshipRow;
      if (row.status === "accepted") return { ok: true, status: "accepted" };
      if (row.requester_id === otherUserId) {
        await sb
          .from("friendships")
          .update({ status: "accepted", accepted_at: nowIso() })
          .eq("id", fid);
        return { ok: true, status: "accepted" };
      }
      return { ok: true, status: "pending" };
    }
    const participantIds = [currentUserId, otherUserId].sort();
    const { error } = await sb.from("friendships").insert({
      id: fid,
      participant_ids: participantIds,
      requester_id: currentUserId,
      recipient_id: otherUserId,
      status: "pending",
      created_at: nowIso(),
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, status: "pending" };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to send request.",
    };
  }
}

export async function acceptFriendRequestSupabase(
  friendshipDocId: string,
): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { error } = await sb
    .from("friendships")
    .update({ status: "accepted", accepted_at: nowIso() })
    .eq("id", friendshipDocId);
  return !error;
}

export async function removeFriendshipSupabase(
  friendshipDocId: string,
): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { error } = await sb.from("friendships").delete().eq("id", friendshipDocId);
  return !error;
}
