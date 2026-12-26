/**
 * Server-side loader for published marketing trips.
 *
 * Used by /trips so the listing is in the initial HTML instead of a
 * client-only "Loading trips" placeholder. Never import from a
 * "use client" file.
 */

import { TRIPS_DATA, type Trip } from "./trips-data";
import { useSupabaseBackend } from "./supabase";
import { getAnonServerClient } from "./supabase-server";

interface TripRow {
  id: string;
  title: string | null;
  destination: string | null;
  country: string | null;
  dates: string | null;
  duration: string | null;
  price: number | null;
  deposit: number | null;
  status: string | null;
  spots: number | null;
  spots_left: number | null;
  description: string | null;
  highlights: string[] | null;
  includes: string[] | null;
  not_included: string[] | null;
  emoji: string | null;
  gradient: string | null;
  image: string | null;
  image_position: string | null;
  published: boolean | null;
  featured: boolean | null;
  sort_order: number | null;
  booking_url: string | null;
  booking_label: string | null;
}

function asArray(v: string[] | null): string[] {
  return Array.isArray(v) ? v : [];
}

function rowToTrip(r: TripRow): Trip {
  return {
    id: r.id,
    title: r.title ?? "",
    destination: r.destination ?? "",
    country: r.country ?? "",
    dates: r.dates ?? "",
    duration: r.duration ?? "",
    price: r.price ?? 0,
    deposit: r.deposit ?? 0,
    status: (r.status as Trip["status"]) ?? "available",
    spots: r.spots ?? 0,
    spotsLeft: r.spots_left ?? 0,
    description: r.description ?? "",
    highlights: asArray(r.highlights),
    includes: asArray(r.includes),
    notIncluded: asArray(r.not_included),
    emoji: r.emoji ?? "",
    gradient: r.gradient ?? "",
    image: r.image ?? "",
    imagePosition: r.image_position ?? undefined,
    published: r.published ?? undefined,
    featured: r.featured ?? undefined,
    order: r.sort_order ?? undefined,
    bookingUrl: r.booking_url ?? undefined,
    bookingLabel: r.booking_label ?? undefined,
  };
}

function sortTrips(list: Trip[]): Trip[] {
  return [...list].sort((a, b) => {
    const ao = a.order ?? Number.MAX_SAFE_INTEGER;
    const bo = b.order ?? Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return a.title.localeCompare(b.title);
  });
}

async function loadFromSupabase(): Promise<Trip[]> {
  const sb = getAnonServerClient();
  if (!sb) return [];
  try {
    const { data, error } = await sb.from("trips").select("*").limit(500);
    if (error || !data) return [];
    return sortTrips(
      (data as TripRow[])
        .map(rowToTrip)
        .filter((t) => t.published !== false),
    );
  } catch (err) {
    console.warn("[trips-server] Supabase load failed", err);
    return [];
  }
}

/** Published trips for marketing pages. Falls back to the coded seed. */
export async function loadPublicTrips(): Promise<Trip[]> {
  if (!useSupabaseBackend) {
    return sortTrips(TRIPS_DATA.filter((t) => t.published !== false));
  }
  const live = await loadFromSupabase();
  return live.length ? live : sortTrips(TRIPS_DATA);
}
