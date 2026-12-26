"use client";

import Image from "next/image";
import { Flame } from "lucide-react";
import { EditableText } from "@/components/inline/editable-text";
import { EditableImage } from "@/components/inline/editable-image";
import { CampCtaButtons } from "./camp-cta-buttons";
import { CampFacts } from "./camp-facts";

export function CampHero() {
  return (
    <section className="canvas-editorial grain relative overflow-hidden pb-14 pt-6 sm:pb-16 sm:pt-8">
      <div className="mesh-warm" />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        {/* LCP: camp wordmark + H1 must be visible in the initial HTML. */}
        <div className="mx-auto mb-4 w-24 sm:w-28">
          <Image
            src="/camp/hero-graphic.png"
            alt="Amigas Summer Camp"
            width={300}
            height={300}
            priority
            sizes="112px"
            className="mx-auto h-auto w-full drop-shadow-[0_8px_24px_rgb(255_0_153/0.18)]"
          />
        </div>
        <div>
          <div className="pill-glass mx-auto mb-6 flex w-fit items-center gap-2.5 px-4 py-1.5">
            <Flame className="h-4 w-4 text-[#FF7F50]" aria-hidden="true" />
            <EditableText id="camp.hero.date" as="span" className="eyebrow text-[#B51760]">All-Inclusive · Aug 28–30, 2026</EditableText>
          </div>
          <h1 className="text-editorial font-display text-ink text-balance">
            <EditableText id="camp.hero.title" as="span">Relive Summer Camp — </EditableText>
            <EditableText id="camp.hero.titleAccent" as="span" className="font-display-italic marker-swipe text-[#B51760]">but make it Amigas</EditableText>
          </h1>
          <EditableText
            id="camp.hero.subtitle"
            as="p"
            multiline
            className="text-lead font-[family-name:var(--font-sans)] mx-auto mt-6 max-w-2xl text-ink-soft"
          >
            An all-inclusive nostalgic weekend designed for Latina women craving connection, laughter, and the kind of friendships that feel like home.
          </EditableText>
          <CampFacts className="mt-7" />
          <CampCtaButtons className="mt-9 items-center justify-center" />
        </div>
      </div>

      <div className="relative mx-auto mt-14 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative h-[400px] w-full overflow-hidden rounded-[2rem] elevate-4 ring-1 ring-white/60 sm:h-[500px]">
          <EditableImage
            id="camp.hero.bg"
            src="/camp/hero-photo.jpg"
            alt="Amigas laughing together at Summer Camp"
            fill
            priority
            sizes="(max-width: 1280px) 92vw, 1024px"
            className="object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#221019]/20 via-transparent to-transparent" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
