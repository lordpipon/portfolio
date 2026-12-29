"use client";

import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { BrandIcon, brandColours } from "@/components/brand-icon";
import { CopyButton } from "@/components/copy-button";
import { SectionHead } from "@/components/moving-text";
import { socials, type Social } from "@/lib/content";

function Inside({ social, corner }: { social: Social; corner: React.ReactNode }) {
  return (
    <>
      <span className="social-top">
        <BrandIcon name={social.brand} size={36} />
        {corner}
      </span>
      <span className="social-text">
        <span>{social.name}</span>
        <strong>{social.handle}</strong>
        <span>{social.line}</span>
      </span>
      <span className="social-ghost">
        <BrandIcon name={social.brand} size={190} />
      </span>
    </>
  );
}

export function Socials() {
  return (
    <section id="socials" className="section">
      <SectionHead title="Find me elsewhere">Same name almost everywhere.</SectionHead>
      <ul className="social-grid">
        {socials.map((social, i) => {
          const style = { ...brandColours(social.brand), "--i": i % 3 } as CSSProperties;
          return (
            <li key={social.name} data-reveal style={style}>
              {social.href ? (
                <a
                  className="card social branded"
                  style={style}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-glow
                >
                  <Inside
                    social={social}
                    corner={<ArrowUpRight className="corner-arrow" size={20} aria-hidden="true" />}
                  />
                </a>
              ) : (
                <CopyButton
                  className="card social branded"
                  style={style}
                  value={social.handle}
                  glow
                >
                  {(icon, done) => (
                    <Inside
                      social={done ? { ...social, line: "Copied!" } : social}
                      corner={<span className="corner-arrow">{icon}</span>}
                    />
                  )}
                </CopyButton>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
