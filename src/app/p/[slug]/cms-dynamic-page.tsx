"use client";

import { useCms, type CmsPage } from "@/lib/cms-store";
import { ElementRenderer } from "@/components/builder/element-renderer";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { CmsPageWrapper } from "@/components/admin/cms-page-wrapper";

export function CmsDynamicPage({
  slug,
  initialPage,
}: {
  slug: string;
  initialPage: CmsPage;
}) {
  const live = useCms((s) => s.pages[slug]);
  const page = live ?? initialPage;

  return (
    <CmsPageWrapper slug={slug}>
      <Navbar />
      <main className="min-h-screen pt-[88px]">
        <section className="grain relative bg-[#FDFCF7]">
          <div className="absolute inset-0 pattern-dots opacity-[0.04]" aria-hidden="true" />
          <div className="relative mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="space-y-6">
              {page.elements.map((el) => (
                <ElementRenderer key={el.id} element={el} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </CmsPageWrapper>
  );
}
