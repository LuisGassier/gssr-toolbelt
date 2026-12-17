/**
 * 12 — Text scramble / decode on view
 * Stack: GSAP ScrambleTextPlugin | Vanilla: identical
 * CSS: css/patterns.css (r12)
 *
 * PURPOSE  Decode a short label or statistic from noise into its final characters once
 *          it scrolls into view, drawing the eye to a key phrase.
 * BEST FOR 2–5 short labels/metrics/location names per page; "system online" moments.
 * AVOID    Headlines/body copy, legal or safety text, strings the user needs immediately,
 *          more than ~40 characters (legibility and CPU cost), accessible names.
 * CHOREO   ScrollTrigger: trigger element, start "top 82%", once: true (toggleActions default).
 *          Tween: duration 1.0, ease "none", scrambleText { text: final, chars: "upperCase",
 *          speed: 0.45, revealDelay: 0.15, tweenLength: false }.
 *          "upperCase" resolves to A–Z; for numbers use "0123456789" (keeps digits, avoids
 *          letter noise on a metric). GSAP's scrambleText starts from the element's current
 *          text (already the final string) and decodes to `text`.
 * PERF     Text replacement per tick; fine for short strings. Do not scrub it; play once.
 *          Nothing to preload. Keep the element narrow (layout is stable — use
 *          font-variant-numeric: tabular-nums and a min-width/ch to avoid width jitter).
 * REDUCED  matchMedia skips the tween; the visual span already contains the final text.
 * A11Y     The animated span is aria-hidden="true" for the whole lifetime; a visually hidden
 *          sibling carries the real final text so screen readers never hear noise. Do not rely
 *          on aria-label alone for elements other than headings/labels with a role.
 * MISTAKES Putting the animation on the element that holds the accessible name (screen readers
 *          read "A#7!x"); animating the whole paragraph; not restoring/keeping the final string
 *          when the tween is interrupted; using scramble on numbers with random letters.
 */
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrambleTextPlugin, ScrollTrigger, useGSAP);

type Props = {
  /** Final visible string. Keep it under ~40 characters. */
  text: string;
  /** "upperCase" for words; "0123456789" for numeric metrics. */
  charset?: "upperCase" | "lowerCase" | "0123456789";
  className?: string;
};

export function ScrambleReveal({ text, charset = "upperCase", className }: Props) {
  const root = useRef<HTMLSpanElement>(null);
  const visual = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.to(visual.current, {
          duration: 1.0,
          ease: "none",
          scrambleText: {
            text,
            chars: charset,
            speed: 0.45,
            revealDelay: 0.15,
            tweenLength: false,
          },
          scrollTrigger: {
            trigger: root.current,
            start: "top 82%",
            once: true,
          },
        });
        return () => {
          tween.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <span ref={root} className={`r12 ${className ?? ""}`}>
      <span ref={visual} className="r12-visual" aria-hidden="true">
        {text}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

/* Notes
 * - `charset: "0123456789"` keeps metrics numeric. For mixed case text, pass a custom string
 *   such as "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" (ScrambleTextPlugin accepts any string).
 * - The scroll trigger lives on the outer span, not the animated inner span.
 * - ScrambleTextPlugin became free with GSAP 3.13 (2025) under the standard no-charge license.
 */
