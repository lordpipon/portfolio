import type { Metadata } from "next";
import Link from "next/link";
import {
  Cloud,
  Github,
  Mail,
  MessageCircle,
  Music2,
  Youtube,
  Gamepad2,
  ArrowUpRight,
  ArrowLeft,
} from "lucide-react";
import { StudioCallout } from "@/components/studio-callout";
import { Topbar } from "@/components/topbar";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with lordpipon. Find my email and social profiles.",
};

const socials = [
  {
    name: "Discord",
    handle: "@piponidlo",
    href: "https://discord.com/app",
    icon: MessageCircle,
  },
  {
    name: "Bluesky",
    handle: "@lordpipon.com",
    href: "https://bsky.app/profile/lordpipon.com",
    icon: Cloud,
  },
  {
    name: "TikTok",
    handle: "@lordpipon",
    href: "https://www.tiktok.com/@lordpipon",
    icon: Music2,
  },
  {
    name: "TikTok",
    handle: "@thinkpad.sh",
    href: "https://www.tiktok.com/@thinkpad.sh",
    icon: Music2,
  },
  {
    name: "YouTube",
    handle: "@lordpipon",
    href: "https://www.youtube.com/@lordpipon",
    icon: Youtube,
  },
  {
    name: "GitHub",
    handle: "@lordpipon",
    href: "https://github.com/lordpipon",
    icon: Github,
  },
  {
    name: "Steam",
    handle: "@lordpipon",
    href: "https://steamcommunity.com/id/lordpipon/",
    icon: Gamepad2,
  },
  {
    name: "JobIndustries",
    handle: "@jobindustries",
    href: "https://steamcommunity.com/id/jobindustries/",
    icon: Gamepad2,
  },
  {
    name: "Email",
    handle: "lordpipon@gmail.com",
    href: "mailto:lordpipon@gmail.com",
    icon: Mail,
  },
];

export default function ContactPage() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Topbar />
      <main id="main" className="portfolio-shell">
        <section id="socials" className="contact-page">
          <div className="contact-banner" data-dust-stage>
            <h1 data-dust-word>Say hello.</h1>
          </div>
          <div className="contact-intro">
            <p>
              Email me about a project, or find me on one of the platforms
              below.
            </p>
            <a
              className="btn btn-primary btn-large"
              href="mailto:lordpipon@gmail.com"
            >
              <Mail size={18} /> lordpipon@gmail.com
            </a>
          </div>
          <div className="social-grid">
            {socials.map((social) => (
              <a
                key={social.href}
                href={social.href}
                {...(social.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="social-card"
                data-glow
              >
                <social.icon size={19} />
                <span>
                  <strong>{social.name}</strong>
                  <small>{social.handle}</small>
                </span>
                <ArrowUpRight size={16} className="social-arrow" />
              </a>
            ))}
          </div>
        </section>
        <StudioCallout />
        <footer>
          <Link href="/" className="btn btn-secondary btn-small">
            <ArrowLeft size={15} /> Back to portfolio
          </Link>
          <p>lordpipon.</p>
        </footer>
      </main>
    </>
  );
}
