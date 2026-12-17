/**
 * 04 — Sticky stacked cards (CSS sticky + Motion depth)
 * Stack: CSS position: sticky + motion/react useScroll/useTransform | Vanilla: useTransform from "motion"
 * CSS: css/patterns.css (r04)
 *
 * PURPOSE  Let a sequence of cards pile up as the page scrolls; each card that
 *          gets covered recedes (scale + fade) to create depth without pinning.
 * BEST FOR 3–5 feature cards, testimonials, or chapter summaries on a marketing page.
 * AVOID    More than ~5 cards (the last ones feel redundant); variable-height cards that
 *          would hide their own headings; any ancestor with transform/overflow:clip that
 *          breaks position: sticky; reduced-motion users forced through a long stack.
 * CHOREO   CSS: each card is a sticky grid row at top: 0 inside its own 100svh item.
 *          Scroll p for card i = target item offset ["start start", "end start"]:
 *          p 0.00 = card i pinned at top; p 1.00 = next item's top reaches viewport top.
 *          scale   p 0→1 : 1 → 0.92 (linear, transform-origin top center) [disabled on last card]
 *          opacity p 0→1 : 1 → 0.72
 *          Next card arrives naturally over 1.00 viewport of scroll; no tween needed.
 *          Optional: add `filter: blur(0→2px)` only if device is desktop; skip on mobile.
 * PERF     Only transform/opacity are driven by scroll (Motion can offload direct transforms
 *          to ScrollTimeline on supported browsers). No scroll listeners, no pin spacers,
 *          no layout reads in JS (Motion measures the target once and on resize).
 * REDUCED  useReducedMotion(): MotionValues are ignored (style scale/opacity = 1). Sticky CSS
 *          still works, but consider collapsing the stack to a normal vertical list in CSS
 *          under prefers-reduced-motion so there is no covered-card effect at all.
 * A11Y     DOM order is reading order. Cards remain in normal flow; nothing is focus-trapped.
 *          Links inside a covered card are still tabbable — if cards contain links, add
 *          `inert` (React 19) to every card except the top one based on active index, or keep
 *          cards link-free. Text contrast must hold at the 0.72 end state (white on #141414 is
 *          still > 7:1); if you need more dimming, do it on a decorative layer, not on copy.
 * MISTAKES top offset equal for every card (no visible stack edge) — give each item a 14–18px
 *          top padding; putting `overflow: hidden` on the section wrapper (kills sticky);
 *          animating height/padding; measuring getBoundingClientRect on scroll in React state.
 */
"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

type Card = { id: string; kicker: string; title: string; body: string };

function StackCard({ card, index, total }: { card: Card; index: number; total: number }) {
  const itemRef = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const isLast = index === total - 1;

  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ["start start", "end start"],
  });

  // The last card has nothing coming over it, so it never recedes.
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.72]);

  return (
    <li
      ref={itemRef}
      className="r04-item"
      style={{ "--i": index } as CSSProperties}
      aria-labelledby={`r04-card-${card.id}`}
    >
      <motion.article
        className="r04-card"
        style={reduce || isLast ? { scale: 1, opacity: 1 } : { scale, opacity }}
      >
        <span className="r04-index" aria-hidden="true">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <p className="r04-kicker">{card.kicker}</p>
        <h3 id={`r04-card-${card.id}`} className="r04-title">
          {card.title}
        </h3>
        <p className="r04-body">{card.body}</p>
      </motion.article>
    </li>
  );
}

export function StickyStack({ cards }: { cards: Card[] }) {
  return (
    <section className="r04-stack" aria-label="What we build">
      <ol className="r04-list">
        {cards.map((card, i) => (
          <StackCard key={card.id} card={card} index={i} total={cards.length} />
        ))}
      </ol>
      <div className="r04-spacer" aria-hidden="true" />
    </section>
  );
}

/* Notes
 * - Each .r04-item is exactly 100svh tall and `position: sticky; top: 0`. The card inside
 *   has `padding-top: calc(14px + var(--i) * 14px)` so covered cards peek out at the top.
 * - If cards contain links: lift an `activeIndex` via IntersectionObserver and set
 *   `inert={i < activeIndex}` on each item; this recipe assumes non-interactive cards.
 * - Vanilla: same useScroll/useTransform hooks from "motion" with a data attribute for --i.
 */
