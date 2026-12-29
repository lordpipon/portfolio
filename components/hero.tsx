import { ArrowDown, MapPin, MessageCircle } from "lucide-react";
import { CzechTime } from "@/components/clock";
import { CzechFlag } from "@/components/flag";
import { SocialButtons } from "@/components/social-buttons";
import { Tagline } from "@/components/tagline";

export function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-stage" data-dots-stage>
        <h1 data-dots-word>lordpipon.</h1>
      </div>
      <div className="hero-base">
        <div className="hero-copy">
          <p className="hero-roles">Creator. Builder. Developer.</p>
          <Tagline />
          <p className="hero-lead">
            I love AI tools, Linux, Minecraft servers, and making things I want to use.
          </p>
          <p className="hero-note">The greatest developer you’ve ever seen. Trust.</p>
          <div className="actions">
            <a className="btn btn-primary btn-large" href="#projects">
              See my projects <ArrowDown size={18} />
            </a>
            <a className="btn btn-secondary btn-large" href="#contact">
              Contact me <MessageCircle size={18} />
            </a>
          </div>
        </div>
        <aside className="hero-side" aria-label="Where to find me">
          <div className="cat-perch" data-dots-cat aria-hidden="true" />
          <div className="place-card">
            <p className="place">
              <MapPin size={18} aria-hidden="true" />
              Czech Republic <CzechFlag />
              <CzechTime />
            </p>
            <SocialButtons />
          </div>
        </aside>
      </div>
    </section>
  );
}
