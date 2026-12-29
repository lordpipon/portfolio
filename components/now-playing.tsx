"use client";

import { useEffect, useRef, useState } from "react";
import type { Song } from "@/lib/live";

/** The radio's current song, refreshed only while the element is on screen. */
export function useSong<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [song, setSong] = useState<Song | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    let timer = 0;
    let gone = false;
    const load = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/radio");
        const next: Song | null = response.ok ? await response.json() : null;
        if (!gone) setSong(next);
      } catch {
        if (!gone) setSong(null);
      }
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (!entry.isIntersecting) return;
        load();
        timer = window.setInterval(load, 20000);
      },
      { rootMargin: "300px" },
    );
    watch.observe(ref.current);
    return () => {
      gone = true;
      clearInterval(timer);
      watch.disconnect();
    };
  }, []);
  return { ref, song };
}

export function Equaliser({ bars = 4 }: { bars?: number }) {
  return (
    <span className="equaliser" aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

export function NowPlaying() {
  const { ref, song } = useSong<HTMLDivElement>();
  return (
    <div className="now-playing" ref={ref}>
      {song && (
        <>
          <Equaliser />
          <span>
            Now playing: <strong>{song.title}</strong>
            {song.artist && ` by ${song.artist}`}
          </span>
        </>
      )}
    </div>
  );
}
