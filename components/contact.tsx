"use client";

import { ArrowUpRight, Mail } from "lucide-react";
import { BrandIcon, brandColours } from "@/components/brand-icon";
import { CopyButton } from "@/components/copy-button";
import { RisingTitle } from "@/components/moving-text";
import { PixelIcon } from "@/components/pixel-icon";
import { discord, email, socials, studio } from "@/lib/content";

const bluesky = socials.find((social) => social.brand === "bluesky");

export function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact-cat" data-dots-cat aria-hidden="true" />
      <div className="contact-panel" data-reveal>
        <div className="contact-rings" aria-hidden="true" />
        <RisingTitle>Need help creating something?</RisingTitle>
        <p className="contact-note">Email me about a project, or add me on Discord.</p>
        <a className="contact-email" href={`mailto:${email}`}>
          {email}
        </a>
        <div className="actions">
          <a className="btn btn-primary btn-large" href={`mailto:${email}`}>
            Send me an email <Mail size={18} />
          </a>
          <CopyButton className="btn btn-secondary btn-large" value={email}>
            {(icon, done) => (
              <>
                {done ? "Copied!" : "Copy email"} {icon}
              </>
            )}
          </CopyButton>
        </div>
        <ul className="contact-links">
          <li>
            <a className="contact-link" href={studio} target="_blank" rel="noopener noreferrer">
              <PixelIcon name="block" pixel={2} />
              <span>
                My studio <strong>studio.lordpipon.com</strong>
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </li>
          <li>
            <CopyButton
              className="contact-link branded"
              style={brandColours("discord")}
              value={discord}
            >
              {(icon, done) => (
                <>
                  <BrandIcon name="discord" size={28} />
                  <span>
                    {done ? "Copied!" : "Discord"} <strong>{discord}</strong>
                  </span>
                  {icon}
                </>
              )}
            </CopyButton>
          </li>
          {bluesky && (
            <li>
              <a
                className="contact-link branded"
                style={brandColours("bluesky")}
                href={bluesky.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <BrandIcon name="bluesky" size={28} />
                <span>
                  Bluesky <strong>{bluesky.handle}</strong>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
