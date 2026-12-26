import type { Metadata } from "next";
import { seoMetadata } from "@/lib/seo-config";

export function generateMetadata(): Promise<Metadata> {
  return seoMetadata("links", {
    title: "Links — Trips, Camp, Community & Socials",
    description:
      "Official Amigas Y Más Social links: group trips, Summer Camp, community events, Instagram, and how to join the Latina travel sisterhood.",
    canonical: "/links",
  });
}

export default function LinksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
