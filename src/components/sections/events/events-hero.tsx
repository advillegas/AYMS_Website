"use client";

import { EditableText } from "@/components/inline/editable-text";

/** Light editorial hero band for the public events page. */
export function EventsHero() {
  return (
    <section className="canvas-editorial grain relative overflow-hidden py-28 sm:py-32">
      <div className="mesh-warm" />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="pill-glass mx-auto mb-7 flex w-fit items-center gap-2.5 px-4 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF0099] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF0099]" />
          </span>
          <EditableText as="span" id="events.hero.eyebrow" className="eyebrow text-[#B51760]">
            Always Something Happening
          </EditableText>
        </div>
        <h1 className="text-editorial font-display text-ink text-balance">
          <EditableText as="span" id="events.hero.title">Upcoming</EditableText>{" "}
          <EditableText as="span" id="events.hero.titleAccent" className="font-display-italic marker-swipe text-[#B51760]">Events</EditableText>
        </h1>
        <EditableText
          as="p"
          id="events.hero.lead"
          className="text-lead font-[family-name:var(--font-sans)] mx-auto mt-6 max-w-xl text-ink-soft"
        >
          Coffee meetups, camp weekends, group trips, and social celebrations.
          There&apos;s always something happening with AYMS.
        </EditableText>
      </div>
    </section>
  );
}
