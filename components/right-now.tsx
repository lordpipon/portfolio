import Image from "next/image";
import { CzechTime } from "@/components/clock";
import { CzechFlag } from "@/components/flag";
import { SectionHead } from "@/components/moving-text";
import { CountdownCard, PushCard, RadioCard } from "@/components/now-cards";
import { latestPush } from "@/lib/live";

export async function RightNow() {
  const push = await latestPush();
  return (
    <section id="now" className="section">
      <SectionHead title="Right now">This part updates itself, so it’s never out of date.</SectionHead>
      <div className="now-grid">
        <div className="card now-card now-me" data-glow data-reveal>
          <div className="now-who">
            <Image src="/pfp.png" alt="" width={72} height={72} />
            <p>
              <strong>@lordpipon</strong>
              <span>Developer</span>
            </p>
          </div>
          <p className="now-big">Making things I want to use</p>
          <div className="now-time">
            <span>
              Local time <CzechFlag />
            </span>
            <CzechTime seconds />
          </div>
        </div>
        <RadioCard />
        <CountdownCard />
        <PushCard push={push} />
      </div>
    </section>
  );
}
