import type { Metadata } from "next";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { PrivacyBody } from "@/components/sections/legal/privacy-body";
import { socialMetadata } from "@/lib/seo-config";

// All visible copy lives in PrivacyBody, where every heading/paragraph is
// click-to-edit for admins (cms_config overrides, "privacy.*" ids).

const TITLE = "Privacy Policy";
const DESCRIPTION =
  "How Amigas Y Más Social collects, uses, shares, and protects your personal " +
  "information across our website and community platform.";

export const metadata: Metadata = {
  // Root layout applies the "%s | Amigas Y Más Social" template.
  title: TITLE,
  description: DESCRIPTION,
  ...socialMetadata({
    title: TITLE,
    description:
      "How we collect, use, and protect your information at Amigas Y Más Social.",
    canonical: "/privacy",
  }),
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main className="canvas-editorial min-h-screen pt-[88px]">
        <PrivacyBody />
      </main>
      <Footer />
    </>
  );
}
