import { About } from "@/components/about";
import { BrandSheet } from "@/components/brand-sheet";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { Keyboard } from "@/components/keyboard";
import { SectionHead } from "@/components/moving-text";
import { Projects } from "@/components/projects";
import { RightNow } from "@/components/right-now";
import { Servers } from "@/components/servers";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { Socials } from "@/components/socials";

// Picks up the latest push to GitHub every fifteen minutes.
export const revalidate = 900;

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <BrandSheet />
      <SiteNav />
      <main id="main" className="shell">
        <Hero />
        <About />
        <Projects />
        <section id="tools" className="section">
          <SectionHead title="Tools I use">
            Press a key, here or on your own keyboard.
          </SectionHead>
          <Keyboard />
        </section>
        <Servers />
        <RightNow />
        <Socials />
        <Contact />
        <SiteFooter />
      </main>
    </>
  );
}
