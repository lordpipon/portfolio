"use client";

import { useEffect, useRef, useState } from "react";

type Song = { title: string; artist: string } | null;

/** The radio's current song, refreshed only while the card is on screen. */
export function NowPlaying() {
  const ref = useRef<HTMLDivElement>(null);
  const [song, setSong] = useState<Song>(null);
  useEffect(() => {
    if (!ref.current) return;
    let timer = 0;
    let gone = false;
    const load = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/radio");
        const next: Song = response.ok ? await response.json() : null;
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
  return (
    <div className="now-playing" ref={ref}>
      {song && (
        <>
          <span className="equaliser" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
          <span>
            Now playing: <strong>{song.title}</strong>
            {song.artist && ` by ${song.artist}`}
          </span>
        </>
      )}
    </div>
  );
}
