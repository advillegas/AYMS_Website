import type { Metadata } from "next";

/**
 * Server-side per-page SEO overrides.
 *
 * The owner edits page titles/descriptions in Admin → SEO; they're stored in
 * the `cms_config` table under the single `seo` doc, keyed by page slug:
 *   { home: { title, description }, trips: { … }, … }
 *
 * Page `layout.tsx` files call `seoMetadata()` from their `generateMetadata`,
 * so overrides are rendered server-side (crawlable) and refreshed via ISR.
 * Everything falls back to the coded defaults, so SEO never breaks if nothing
 * is customized or Supabase is unreachable.
 *
 * Next.js metadata is shallow-merged: a child `openGraph` / `twitter` object
 * REPLACES the parent entirely. Always re-state images, card type, and site
 * handles here so subpages keep the default share image.
 */

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const SITE_NAME = "Amigas Y Más Social";
export const SITE_URL = "https://amigasymassocial.com";

export const DEFAULT_OG_IMAGE = {
  url: "/og-default.png",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — connect, empower, celebrate`,
} as const;

export interface PageSeo {
  title?: string;
  description?: string;
}
export type SeoDoc = Record<string, PageSeo>;

/** Page slugs that expose editable SEO (must match the admin SEO panel). */
export const SEO_PAGES: { slug: string; label: string }[] = [
  { slug: "home", label: "Home" },
  { slug: "trips", label: "Trips" },
  { slug: "concierge", label: "Concierge" },
  { slug: "events", label: "Events" },
  { slug: "gallery", label: "Gallery" },
  { slug: "faq", label: "FAQ" },
  { slug: "quiz", label: "Travel Quiz" },
  { slug: "featured", label: "Featured Event" },
  { slug: "camp", label: "Summer Camp" },
  { slug: "links", label: "Links" },
  { slug: "llm", label: "Company Profile (/llm)" },
];

async function fetchSeoDoc(): Promise<SeoDoc> {
  if (!SB_URL || !SB_KEY) return {};
  try {
    const res = await fetch(
      `${SB_URL}/rest/v1/cms_config?key=eq.seo&select=value`,
      {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        // ISR: edits go live within ~2 min without a redeploy.
        next: { revalidate: 120 },
      },
    );
    if (!res.ok) return {};
    const rows = (await res.json()) as { value: SeoDoc }[];
    return rows?.[0]?.value ?? {};
  } catch {
    return {};
  }
}

export async function getPageSeo(slug: string): Promise<PageSeo> {
  const doc = await fetchSeoDoc();
  return doc?.[slug] ?? {};
}

/** Shared Open Graph + Twitter fields so subpages keep the default share image. */
export function socialMetadata(opts: {
  title: string;
  description: string;
  canonical: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const branded = opts.title.includes(SITE_NAME)
    ? opts.title
    : `${opts.title} | ${SITE_NAME}`;
  return {
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      title: branded,
      description: opts.description,
      url: opts.canonical,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      site: "@amigasymassocial",
      creator: "@amigasymassocial",
      title: branded,
      description: opts.description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

/**
 * Merge a page's SEO override over its coded defaults into a Next `Metadata`
 * patch (title + description + canonical + OG/Twitter mirrors).
 *
 * `title` is the unbranded page title. The root layout template appends
 * `| Amigas Y Más Social`, so callers must not include the brand name.
 */
export async function seoMetadata(
  slug: string,
  defaults: { title: string; description: string; canonical: string },
): Promise<Metadata> {
  const o = await getPageSeo(slug);
  const title = o.title?.trim() || defaults.title;
  const description = o.description?.trim() || defaults.description;
  return {
    title,
    description,
    ...socialMetadata({
      title,
      description,
      canonical: defaults.canonical,
    }),
    alternates: { canonical: defaults.canonical },
  };
}
