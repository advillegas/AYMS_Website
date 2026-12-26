import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPublishedCmsPage } from "@/lib/cms-pages-server";
import { socialMetadata } from "@/lib/seo-config";
import { CmsDynamicPage } from "./cms-dynamic-page";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await loadPublishedCmsPage(slug);
  if (!page) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }
  const title = page.title || slug;
  const description = `${title} — Amigas Y Más Social`;
  return {
    title,
    description,
    ...socialMetadata({
      title,
      description,
      canonical: `/p/${slug}`,
    }),
    alternates: { canonical: `/p/${slug}` },
  };
}

export default async function DynamicCmsRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await loadPublishedCmsPage(slug);
  if (!page) notFound();
  return <CmsDynamicPage slug={slug} initialPage={page} />;
}
