import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { CmsPageWrapper } from "@/components/admin/cms-page-wrapper";
import { EventsHero } from "@/components/sections/events/events-hero";
import { EventsBody } from "@/components/sections/events/events-body";
import { EventsCta } from "@/components/sections/events/events-cta";
import { loadPublicEvents } from "@/lib/events-server";

export const revalidate = 120;

export default async function EventsPage() {
  const events = await loadPublicEvents();
  return (
    <CmsPageWrapper slug="events">
      <Navbar />
      <main className="min-h-screen pt-[88px]">
        <EventsHero />
        <EventsBody initialEvents={events} />
        <EventsCta />
      </main>
      <Footer />
    </CmsPageWrapper>
  );
}
