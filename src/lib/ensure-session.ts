"use client";

/**
 * Make sure the Supabase client has a live, authenticated session before an
 * RLS-protected read or write. Without this, a lapsed token silently drops
 * the client to `anon`. Writes are then rejected by row-level security, and
 * community reads (`messages`, `channels`, `conversations`) come back as
 * HTTP 200 [] — every channel looks empty with no error.
 *
 *   - Refreshes an expired access token via getSession() / refreshSession().
 *   - For the password-admin, silently re-mints the bridge session via
 *     /api/auth/admin-session (same path as useAdminSessionRecovery).
 *
 * Concurrent callers share one in-flight attempt so dozens of community
 * subscriptions do not stampede auth-js's internal lock.
 *
 * Returns true when a usable session is present after the attempt.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";
import { useAuth } from "./store";

let inflight: Promise<boolean> | null = null;

async function mintAdminSession(client: SupabaseClient): Promise<boolean> {
  const res = await fetch("/api/auth/admin-session", { method: "POST" });
  if (!res.ok) return false;
  const j = (await res.json()) as {
    ok?: boolean;
    access_token?: string;
    refresh_token?: string;
  };
  if (j?.ok && j.access_token && j.refresh_token) {
    await client.auth.setSession({
      access_token: j.access_token,
      refresh_token: j.refresh_token,
    });
    const { data } = await client.auth.getSession();
    return Boolean(data.session);
  }
  return false;
}

async function ensureOnce(client: SupabaseClient): Promise<boolean> {
  const { data } = await client.auth.getSession();
  if (data.session) return true;

  // getSession() already tries a refresh when the access token is expired.
  // A second explicit refresh covers the case where the first call raced
  // INITIAL_SESSION restore on a cold load.
  const refreshed = await client.auth.refreshSession();
  if (refreshed.data.session) return true;

  // Only the password-admin can self-re-mint; regular members must
  // already hold a Supabase session from sign-in.
  if (useAuth.getState().user?.id !== "admin") return false;
  return mintAdminSession(client);
}

export async function ensureSupabaseSession(
  sb?: SupabaseClient | null,
): Promise<boolean> {
  const client = sb ?? getSupabase();
  if (!client) return false;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      return await ensureOnce(client);
    } catch {
      return false;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}
