"use client";

import { useEffect, useState } from "react";

/** The current moment, refreshed every second. Null until the page is live. */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** Characters that roll over when they change. */
export function Rolling({ value }: { value: string }) {
  return (
    <span className="rolling">
      {[...value].map((character, i) => (
        <span key={i} className={/\d/.test(character) ? "digit" : undefined}>
          <span key={character}>{character}</span>
        </span>
      ))}
    </span>
  );
}

const clockFace = (seconds: boolean) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Prague",
    hour: "2-digit",
    minute: "2-digit",
    ...(seconds && { second: "2-digit" }),
  });
const withSeconds = clockFace(true);
const withoutSeconds = clockFace(false);

/** The time where lordpipon lives. */
export function CzechTime({ seconds = false }: { seconds?: boolean }) {
  const now = useNow();
  const text = now
    ? (seconds ? withSeconds : withoutSeconds).format(now)
    : seconds
      ? "--:--:--"
      : "--:--";
  return (
    <time className="clock" suppressHydrationWarning>
      <Rolling value={text} />
    </time>
  );
}
