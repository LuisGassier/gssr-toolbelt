/**
 * 07 — Parallax layers with clamping (Motion)
 * Stack: motion/react useScroll + useTransform | Vanilla: scroll()/transform() from "motion"
 * CSS: css/patterns.css (r07)
 *
 * PURPOSE  Create depth between 2–4 layers of a hero or editorial break at different scroll
 *          speeds, while guaranteeing nothing drifts outside its frame.
 * BEST FOR Background shapes, product cutouts, oversized numerals behind a headline.
 * AVOID    Parallax on body copy, CTAs, or large full-screen photos (vestibular risk + nauseating);
 *          applying it to every section; parallaxing elements already animated by a pin.
 * CHOREO   Section tracked through viewport: offset ["start end", "end start"].
 *          p=0 when section top touches viewport bottom; p=1 when section bottom leaves viewport top.
 *          Back layer (farthest):  y 48 → -48 px   (total 96px)
 *          Mid layer:              y 84 → -84 px   (total 168px)
 *          Foreground content:     y 24 → -24 px   (small, gives the copy life without blur)
 *          Foreground media:       scale 1.06 → 1   (over first 45% only: input [0, 0.45])
 *          clamp: true (default) on every mapping so overscroll never throws layers off-frame.
 *          Optional smoothing: wrap progress once in useSpring(..., { stiffness: 120, damping: 28,
 *          skipInitialAnimation: true }) — use only on one shared progress, not per layer.
 * PERF     Only transform. Motion's hybrid engine uses native ScrollTimeline for transform/
 *          opacity where supported, falling back to JS; no scroll event listeners in your code.
 *          Layers should be absolutely positioned inside an overflow: clip frame. Avoid
 *          oversized images: each layer moves < 100px so the frame needs only ~120px bleed.
 * REDUCED  useReducedMotion(): all y values become 0 and scale becomes 1. Content stays fully
 *          visible; no fade is required because the effect is purely decorative.
 * A11Y     Decorative layers get aria-hidden and pointer-events: none. Text lives in a normal
 *          non-parallaxed layer. Nothing moves more than ~10% of viewport height.
 * MISTAKES Large parallax ranges (200px+) on text; `clamp: false` causing gaps at section edges;
 *          forgetting absolute layers need a sized parent; nesting useScroll per layer (measure
 *          once, transform many); using `useSpring` on every layer (jank on low-end phones).
 */
"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export function ParallaxLayers({ imageSrc }: { imageSrc: string }) {
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "end start"],
  });

  // Keep hook order stable: compute all mappings, then select static values when reduced.
  const yBack = useTransform(scrollYProgress, [0, 1], [48, -48]);
  const yMid = useTransform(scrollYProgress, [0, 1], [84, -84]);
  const yFront = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const scaleMedia = useTransform(scrollYProgress, [0, 0.45], [1.06, 1]);

  return (
    <section ref={section} className="r07-parallax" aria-labelledby="r07-title">
      <motion.div
        className="r07-layer r07-layer--back"
        aria-hidden="true"
        style={{ y: reduce ? 0 : yBack }}
      >
        <span className="r07-disc" />
      </motion.div>

      <div className="r07-frame">
        <motion.div
          className="r07-media"
          style={{ y: reduce ? 0 : yFront, scale: reduce ? 1 : scaleMedia }}
        >
          <img src={imageSrc} alt="" width={1200} height={1500} loading="lazy" decoding="async" />
        </motion.div>
      </div>

      <motion.div
        className="r07-layer r07-layer--mid"
        aria-hidden="true"
        style={{ y: reduce ? 0 : yMid }}
      >
        <span className="r07-ring" />
      </motion.div>

      <motion.div className="r07-content" style={{ y: reduce ? 0 : yFront }}>
        <p className="r07-eyebrow">Field notes / 07</p>
        <h2 id="r07-title" className="r07-title">
          Depth is a matter of restraint.
        </h2>
        <p className="r07-body">
          Three layers, under 100px of travel each, clamped to the section. If you can name the
          parallax while reading, it is already too much.
        </p>
      </motion.div>
    </section>
  );
}

/* Notes
 * - All layers are absolutely positioned inside .r07-parallax; .r07-content and .r07-frame
 *   sit on a CSS grid cell (grid-area: 1/1) so the section has real height.
 * - For scroll containers other than the window, pass `container: ref` to useScroll.
 * - If the section is inside a sticky/pinned element, parallax is unnecessary — the pinned
 *   timeline already gives you progress; use that instead.
 */
