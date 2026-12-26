import type { Metadata } from "next";
import { seoMetadata } from "@/lib/seo-config";

export function generateMetadata(): Promise<Metadata> {
  return seoMetadata("camp", {
    title: "Amigas Summer Camp — All-Inclusive Latina Weekend",
    description:
      "Relive summer camp with Amigas Y Más Social. An all-inclusive nostalgic weekend for Latina women — cabins, activities, sisterhood, and lifelong friendships. August 28–30, 2026.",
    canonical: "/camp",
  });
}

export default function CampLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
