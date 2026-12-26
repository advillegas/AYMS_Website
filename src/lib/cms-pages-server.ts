/**
 * Server-side CMS page lookup for /p/[slug]. Uses the anon key so RLS
 * still applies; never import from a client component.
 */

import type { BuilderElement } from "./builder-store";
import type { CmsPage } from "./cms-store";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

interface PageRow {
  slug: string;
  title: string | null;
  elements: BuilderElement[] | null;
  is_published: boolean | null;
  is_system: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export async function loadPublishedCmsPage(
  slug: string,
): Promise<CmsPage | null> {
  if (!SB_URL || !SB_KEY || !slug) return null;
  try {
    const res = await fetch(
      `${SB_URL}/rest/v1/cms_pages?slug=eq.${encodeURIComponent(slug)}&select=slug,title,elements,is_published,is_system,created_at,updated_at`,
      {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        next: { revalidate: 120 },
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as PageRow[];
    const row = rows?.[0];
    if (!row || row.is_published === false) return null;
    const elements = Array.isArray(row.elements) ? row.elements : [];
    if (elements.length === 0) return null;
    return {
      slug: row.slug,
      title: row.title ?? row.slug,
      elements,
      isPublished: true,
      isSystem: !!row.is_system,
      createdAt: row.created_at ?? new Date().toISOString(),
      updatedAt: row.updated_at ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
