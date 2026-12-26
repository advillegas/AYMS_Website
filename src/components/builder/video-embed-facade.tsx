"use client";

import { useState } from "react";

function youtubeId(embedUrl: string): string | null {
  try {
    const u = new URL(embedUrl);
    if (u.hostname.includes("youtube.com")) {
      const parts = u.pathname.split("/");
      const idx = parts.indexOf("embed");
      return idx >= 0 ? parts[idx + 1] ?? null : u.searchParams.get("v");
    }
    if (u.hostname === "youtu.be") return u.pathname.slice(1) || null;
  } catch {
    return null;
  }
  return null;
}

/**
 * Click-to-load facade for YouTube/Vimeo. Avoids shipping the third-party
 * iframe (and its JS) until the visitor actually wants to watch.
 */
export function VideoEmbedFacade({
  embedUrl,
  title,
  inert,
}: {
  embedUrl: string;
  title: string;
  inert?: boolean;
}) {
  const [active, setActive] = useState(false);
  const yt = youtubeId(embedUrl);
  const poster = yt
    ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`
    : null;

  if (active && !inert) {
    return (
      <iframe
        src={embedUrl}
        title={title}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (!inert) setActive(true);
      }}
      className="absolute inset-0 flex h-full w-full items-center justify-center bg-[#221019]"
      aria-label={`Play ${title}`}
      style={
        poster
          ? {
              backgroundImage: `url(${poster})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF0099] text-2xl text-white shadow-lg">
        ▶
      </span>
    </button>
  );
}
