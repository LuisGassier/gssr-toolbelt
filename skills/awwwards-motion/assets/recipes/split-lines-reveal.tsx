/**
 * 09 — Split lines / words reveal on scroll (GSAP SplitText 3.13+)
 * Stack: GSAP SplitText + ScrollTrigger | Vanilla: SplitText.create + gsap.from
 * CSS: css/patterns.css (r09)
 *
 * PURPOSE  Reveal a section headline line-by-line from behind a mask when it scrolls in,
 *          with automatic re-splitting when fonts load or the viewport changes width.
 * BEST FOR Section titles, pull quotes, statement lines (max ~3 lines / 20 words).
 * AVOID    Long paragraphs (hundreds of nodes); headings containing links/emphasis you need
 *          read as semantics (SplitText aria:auto flattens nested semantics — see A11Y);
 *          headings with `text-wrap: balance`; re-running on every scroll.
 * CHOREO   SplitText config: type "lines", mask "lines" (wrap each line in overflow: clip
 *          wrapper), autoSplit: true, onSplit creates and RETURNS the animation.
 *          Tween: from(lines, yPercent 115, rotate 1.2, duration 0.95, ease expo.out,
 *          stagger 0.08, scrollTrigger { trigger: heading, start "top 82%", once: true })
 *          Enter at 82% so the first line starts as the section is clearly in view; last
 *          line finishes ~0.35s after start for 3 lines. No pin, no scrub.
 * PERF     Only split what you animate (`type: "lines"`, not chars+words+lines). autoSplit
 *          re-splits only when fonts load or dimensions change AND lines are split.
 *          Do not nest SplitText inside a pinned stage unless you set refresh priorities;
 *          trigger is outside any pin here.
 * REDUCED  matchMedia("(prefers-reduced-motion: no-preference)") creates SplitText and the
 *          tween only. Reduced motion never splits the DOM; original text stays untouched.
 * A11Y     SplitText 3.13 default aria:"auto" puts the full text in aria-label on the heading
 *          and aria-hidden on line/mask children. If the heading contains <a>, <em> or <sup>,
 *          set aria:"none" and provide a visually hidden duplicate with real markup instead.
 *          Keep one <h2>; do not split the page <h1> if it is also your LCP element.
 * MISTAKES Splitting before fonts load without autoSplit; creating animations outside onSplit
 *          so re-splits animate detached nodes; forgetting autoSplit + onSplit pairing; using
 *          lineThreshold (removed in 3.13); splitting SVG text (unsupported).
 */
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EASE, STAGGER } from "./tokens";

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

export function SplitLinesReveal({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(heading.current, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
          autoSplit: true,
          onSplit(self) {
            // Returning the animation lets SplitText revert the old tween and carry its
            // totalTime over when a re-split happens (resize / font load).
            return gsap.from(self.lines, {
              yPercent: 115,
              rotate: 1.2,
              duration: 0.95,
              ease: EASE.expoOut,
              stagger: STAGGER.lines,
              scrollTrigger: {
                trigger: heading.current,
                start: "top 82%",
                once: true,
              },
            });
          },
        });

        return () => {
          // Kills autoSplit listeners; reverts DOM to original text.
          split.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="r09-section" aria-labelledby="r09-title">
      <p className="r09-eyebrow">Chapter 02</p>
      <h2 id="r09-title" ref={heading} className="r09-title">
        {children}
      </h2>
      <p className="r09-body">
        The heading is split into lines only, masked, and revealed once as it enters the reading zone.
      </p>
    </section>
  );
}

/* Usage:
 * <SplitLinesReveal>Good motion is invisible until it is missing.</SplitLinesReveal>
 *
 * Motion alternative (no SplitText): split by words manually and mask each word; words wrap
 * naturally, but line-height clipping needs padding compensation (masked-word rise in
 * references/04-text-and-microinteractions.md).
 */
