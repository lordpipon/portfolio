"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Hourglass } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { Rolling, useNow } from "@/components/clock";
import { Equaliser, useSong } from "@/components/now-playing";
import { PixelIcon } from "@/components/pixel-icon";
import { github, radio } from "@/lib/content";
import type { Push } from "@/lib/live";

const outside = { target: "_blank", rel: "noopener noreferrer" };

export function RadioCard() {
  const { ref, song } = useSong<HTMLAnchorElement>();
  return (
    <a className="card now-card now-radio" href={radio} {...outside} ref={ref} data-glow data-reveal>
      <span className="now-label">
        <PixelIcon name="radio" pixel={2} /> On my radio
      </span>
      <span className="now-main">
        <strong key={song?.title}>{song?.title ?? "Tune in"}</strong>
        <span>{song ? song.artist : "radio.lordpipon.com"}</span>
      </span>
      <Equaliser bars={28} />
      <ArrowUpRight className="corner-arrow" size={20} aria-hidden="true" />
    </a>
  );
}

const pragueYear = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Prague", year: "numeric" });

export function CountdownCard() {
  const now = useNow();
  const next = Number(pragueYear.format(now ?? new Date())) + 1;
  const left = now
    ? Math.max(0, Math.floor((Date.parse(`${next}-01-01T00:00:00+01:00`) - now.getTime()) / 1000))
    : null;
  const parts: [string, number | null][] = [
    ["days", left === null ? null : Math.floor(left / 86400)],
    ["hours", left === null ? null : Math.floor(left / 3600) % 24],
    ["min", left === null ? null : Math.floor(left / 60) % 60],
    ["sec", left === null ? null : left % 60],
  ];
  return (
    <div className="card now-card" data-glow data-reveal>
      <span className="now-label" suppressHydrationWarning>
        <Hourglass size={18} aria-hidden="true" /> Counting down to {next}
      </span>
      <dl className="countdown">
        {parts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <Rolling value={value === null ? "--" : String(value).padStart(2, "0")} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const dates = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Europe/Prague" });
const words = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function ago(from: string) {
  const minutes = (Date.parse(from) - Date.now()) / 60000;
  if (minutes > -60) return words.format(Math.min(-1, Math.round(minutes)), "minute");
  if (minutes > -60 * 24) return words.format(Math.round(minutes / 60), "hour");
  if (minutes > -60 * 24 * 14) return words.format(Math.round(minutes / 1440), "day");
  return dates.format(new Date(from));
}

export function PushCard({ push }: { push: Push | null }) {
  const [when, setWhen] = useState(push ? dates.format(new Date(push.at)) : "");
  useEffect(() => {
    if (push) setWhen(ago(push.at));
  }, [push]);
  return (
    <a className="card now-card" href={push?.href ?? github} {...outside} data-glow data-reveal>
      <span className="now-label">
        <BrandIcon name="github" size={18} /> {push ? "Last pushed to" : "On GitHub"}
      </span>
      <span className="now-main">
        <strong>{push?.name ?? "lordpipon"}</strong>
        <span>{push ? [push.note, when].filter(Boolean).join(" · ") : "See what I’m building"}</span>
      </span>
      <ArrowUpRight className="corner-arrow" size={20} aria-hidden="true" />
    </a>
  );
}
