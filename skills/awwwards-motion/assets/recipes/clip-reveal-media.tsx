/**
 * 08 — Clip-path / mask reveal of media on scroll
 * Stack: motion/react useScroll + useTransform | Vanilla: scroll() + transform() from "motion"
 * CSS: css/patterns.css (r08)
 *
 * PURPOSE  Uncover an editorial image in sync with scroll so it feels "opened" rather than
 *          faded in, while the photo settles from a slight zoom.
 * BEST FOR One hero image or 2–3 large editorial images per page.
 * AVOID    Small UI images, every card in a grid (many animated clip-paths = paint cost);
 *          using this on text; images without explicit dimensions (layout shift).
 * CHOREO   Track the figure from offset ["start 88%", "end 38%"]:
 *          p=0 when figure top reaches 88% of viewport height (just entering);
 *          p=1 when figure end passes 38% (comfortably in the reading zone).
 *          clipPath  p 0→1 : inset(14% 10% 14% 10% round 28px) → inset(0% 0% 0% 0% round 0px)
 *          image     p 0→0.7: scale 1.16 → 1.0 (finishes before clip closes for a settled end)
 *          No opacity animation — the image is never invisible, just cropped.
 * PERF     clip-path is GPU-friendly in current Chrome/Safari/Firefox but not guaranteed
 *          compositor-only. Keep one clip-path animation in view at a time; keep the element
 *          close to its rendered size; do not stack blur/filter on the same node.
 *          Motion's hybrid engine binds direct transform/opacity to ScrollTimeline when it can;
 *          complex clipPath strings may still be kept in JS. Profile on a mid-range Android.
 * REDUCED  useReducedMotion(): clipPath is `inset(0% 0% 0% 0% round 0px)` and scale is 1 from
 *          first paint. No fade substitution needed — the image is always fully visible.
 * A11Y     Real <img> with meaningful alt; the figure sits in normal flow before/after real copy.
 *          Decorative crop only; never crop the subject's face or essential diagram content at
 *          p=0 in a way that breaks understanding for reduced-motion users (it is uncropped there).
 * MISTAKES Animating width/height instead of clip-path; inset values that leave a 1px seam
 *          (browsers antialias the clip edge — keep a background or round values consistent);
 *          starting with opacity: 0 and also clip-path (double-hidden content, bad LCP);
 *          targeting a lazy image that has not loaded (the reveal plays to an empty frame).
 */
"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export function ClipRevealMedia({
  src,
  alt,
  caption,
  aspect = "4 / 3",
}: {
  src: string;
  alt: string;
  caption?: string;
  aspect?: string;
}) {
  const figure = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: figure,
    offset: ["start 88%", "end 38%"],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(14% 10% 14% 10% round 28px)", "inset(0% 0% 0% 0% round 0px)"],
  );
  const scale = useTransform(scrollYProgress, [0, 0.7], [1.16, 1]);

  return (
    <figure ref={figure} className="r08-figure">
      <motion.div
        className="r08-media"
        style={{
          aspectRatio: aspect,
          clipPath: reduce ? "inset(0% 0% 0% 0% round 0px)" : clipPath,
        }}
      >
        <motion.img
          src={src}
          alt={alt}
          width={1600}
          height={1200}
          loading="lazy"
          decoding="async"
          style={{ scale: reduce ? 1 : scale }}
        />
      </motion.div>
      {caption && <figcaption className="r08-caption">{caption}</figcaption>}
    </figure>
  );
}

/* Notes
 * - Direct style binding: if you only need clipPath progress and no derived values, you can
 *   pass the MotionValue straight to style. Here the image scale needs its own range.
 * - Variant: for an even cheaper compositor-only reveal, put overflow: clip on .r08-media and
 *   animate an inner wrapper's clip-path via `inset(0 0 100% 0)` → `inset(0)`; same family.
 * - Safari check: verify `border-radius`+`clip-path` antialiasing on a non-retina display;
 *   add a matching background-color to .r08-media to hide edge fringing.
 */
