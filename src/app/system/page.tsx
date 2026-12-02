import type { Metadata } from "next";
import type { Accent } from "@/content/site";
import { PixelArt } from "@/components/PixelArt";
import { SectionLabel } from "@/components/SectionLabel/SectionLabel";
import { StickyNote } from "@/components/StickyNote/StickyNote";
import { Window } from "@/components/Window/Window";
import { SPRITES, type SpriteName } from "@/lib/sprites";
import styles from "./system.module.css";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

/* Raw palette from src/styles/tokens.css. Components read the semantic tokens instead. */
const PALETTE = [
  "ivory-50",
  "ivory-100",
  "ivory-200",
  "ivory-300",
  "ink-900",
  "ink-700",
  "ink-500",
  "lavender-100",
  "lavender-200",
  "lavender-300",
  "lavender-400",
  "lavender-600",
  "lavender-700",
  "pink-100",
  "pink-200",
  "pink-300",
  "pink-600",
  "sky-100",
  "sky-200",
  "sky-300",
  "sky-600",
  "matcha-100",
  "matcha-200",
  "matcha-300",
  "matcha-600",
  "butter-100",
  "butter-200",
  "butter-300",
  "wood-300",
  "wood-500",
] as const;

const TYPE_STEPS = ["step--2", "step--1", "step-0", "step-1", "step-2", "step-3", "step-4"] as const;

const FONTS = ["font-display", "font-body", "font-mono", "font-pixel"] as const;

const ACCENTS = ["lavender", "pink", "sky", "matcha", "butter"] as const satisfies readonly Accent[];

const SPRITE_NAMES = Object.keys(SPRITES) as SpriteName[];

export default function DesignSystemPage() {
  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>Design system</h1>
        <p className={styles.note}>Internal style guide. Swatches and samples read the live CSS variables.</p>
      </header>

      <div className={styles.sections}>
        <Window title="palette.css" bodyClassName={styles.body}>
          <div className={styles.paletteGrid}>
            {PALETTE.map((name) => (
              <figure key={name} className={styles.swatch}>
                <span className={styles.swatchBlock} style={{ background: `var(--${name})` }} aria-hidden="true" />
                <figcaption className={styles.token}>--{name}</figcaption>
              </figure>
            ))}
          </div>
        </Window>

        <Window title="type.css" bodyClassName={styles.body}>
          <div className={styles.typeList}>
            {TYPE_STEPS.map((step) => (
              <div key={step} className={styles.typeRow}>
                <span className={styles.token}>--{step}</span>
                <p className={styles.typeSample} style={{ fontSize: `var(--${step})` }}>
                  The quick brown fox
                </p>
              </div>
            ))}
            {FONTS.map((font) => (
              <div key={font} className={styles.typeRow}>
                <span className={styles.token}>--{font}</span>
                <p className={styles.typeSample} style={{ fontFamily: `var(--${font})` }}>
                  Ari builds things to see how they work.
                </p>
              </div>
            ))}
          </div>
        </Window>

        <Window title="accents" bodyClassName={styles.body}>
          <p className={styles.note}>
            Each card sets data-accent. The strip shows --accent-soft, --accent, --accent-strong and --accent-ink, left
            to right.
          </p>
          <div className={styles.accentGrid}>
            {ACCENTS.map((accent) => (
              <div key={accent} data-accent={accent} className={styles.accentCard}>
                <div className={styles.strip} aria-hidden="true">
                  <span className={styles.stripSoft} />
                  <span className={styles.stripAccent} />
                  <span className={styles.stripStrong} />
                  <span className={styles.stripInk} />
                </div>
                <span className="chip">{accent}</span>
              </div>
            ))}
          </div>
        </Window>

        <Window title="buttons" bodyClassName={styles.body}>
          <div className={styles.buttonGrid}>
            <div className={styles.demo}>
              <button type="button" className="btn">
                Default
              </button>
              <span className={styles.token}>.btn</span>
            </div>
            <div className={styles.demo}>
              <button type="button" className="btn btn--primary">
                Primary
              </button>
              <span className={styles.token}>.btn btn--primary</span>
            </div>
          </div>
        </Window>

        <Window title="sprites" bodyClassName={styles.body}>
          <div className={styles.spriteGrid}>
            {SPRITE_NAMES.map((name) => (
              <figure key={name} className={styles.sprite}>
                <PixelArt name={name} size={48} />
                <figcaption className={styles.token}>{name}</figcaption>
              </figure>
            ))}
          </div>
        </Window>

        <Window title="components" bodyClassName={styles.body}>
          <div className={styles.componentGrid}>
            <div className={styles.demo}>
              <span className={styles.token}>StickyNote</span>
              <StickyNote>Pinned with washi tape. Keep the tilt small.</StickyNote>
            </div>
            <div className={styles.demo}>
              <span className={styles.token}>SectionLabel</span>
              <SectionLabel command="ls ~/built" id="style-guide-section-label">
                Section heading
              </SectionLabel>
            </div>
          </div>
        </Window>
      </div>
    </div>
  );
}
