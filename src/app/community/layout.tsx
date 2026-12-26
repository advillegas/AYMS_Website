import type { Metadata } from "next";
import { CommunityLayoutClient } from "./community-layout-client";

export const metadata: Metadata = {
  title: "Community",
  robots: { index: false, follow: false },
  alternates: { canonical: "/community" },
};

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CommunityLayoutClient>{children}</CommunityLayoutClient>;
}
