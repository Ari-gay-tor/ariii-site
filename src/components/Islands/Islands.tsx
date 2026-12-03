import type { ComponentType } from "react";
import { passions, type PassionSlug } from "@/content/site";
import { AiIsland } from "./AiIsland";
import { HorrorIsland } from "./HorrorIsland";
import { IndieIsland } from "./IndieIsland";
import { MicrogreensIsland } from "./MicrogreensIsland";
import { PcIsland } from "./PcIsland";
import { RabbitHoleIsland } from "./RabbitHoleIsland";
import { RidingIsland } from "./RidingIsland";
import { SectionHead } from "@/components/SectionHead/SectionHead";
import type { IslandProps } from "./types";
import styles from "./Islands.module.css";

const ART: Record<PassionSlug, ComponentType<IslandProps>> = {
  riding: RidingIsland,
  "pc-building": PcIsland,
  "local-ai": AiIsland,
  games: HorrorIsland,
  microgreens: MicrogreensIsland,
  "indie-software": IndieIsland,
  "rabbit-holes": RabbitHoleIsland,
};

/** The "into" section: every passion as a floating island with field-guide annotations. */
export function Islands() {
  return (
    <section id="into" className={`container ${styles.section}`} aria-labelledby="into-title">
      <SectionHead
        id="into-title"
        eyebrow="field notes, drifting"
        title={
          <>
            What I&apos;m <em>into</em>
          </>
        }
        lede="Small islands of things I keep coming back to."
      />
      <div className={styles.field}>
        {passions.map((passion, i) => {
          const Island = ART[passion.slug];
          return (
            <div key={passion.slug} className={styles.slot}>
              <Island
                fig={`fig. ${String(i + 1).padStart(2, "0")}`}
                passion={passion}
                flip={i % 2 === 1}
                bobDelay={-(i * 1.7)}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
