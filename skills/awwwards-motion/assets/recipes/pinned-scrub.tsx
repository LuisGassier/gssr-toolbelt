/**
 * 03 — Sticky pinned section with progress-driven scrub (ScrollTrigger)
 * Stack: GSAP ScrollTrigger | Vanilla: identical, create inside a scoped context
 * CSS: css/patterns.css (r03)
 *
 * PURPOSE  Convert vertical scroll distance into a controlled, scrubbed beat:
 *          a chapter counter, copy panels, and a progress rail advance in lockstep.
 * BEST FOR One to three chapters per page (process, manifesto, metrics).
 * AVOID    More than ~200vh of scrub per sentence; mobile if the copy is the main content
 *          (fallback is a normal stacked reading flow below 768px); nested pins.
 * CHOREO   ScrollTrigger: trigger = section, pin = same section, start "top top",
 *          end "+=160%" (so 1.6 viewports of scroll), scrub 0.8 (catch-up seconds),
 *          anticipatePin 1, invalidateOnRefresh true.
 *          Track timeline (ease none, scrubbed):
 *          0.00→0.25 chapter 1 active; rule scaleY 0→1; title chars/line reveal
 *          0.25→0.50 panel 1 y -16 fade out while panel 2 enters
 *          0.50→0.75 metric counts 0→84 and bar width 0→84%; panel swap
 *          0.75→1.00 final panel settles, rail reaches 100%
 *          The last 10% is deliberate breathing room before unpin.
 * PERF     Never animate the pinned element itself — only descendants. Only transforms/opacity
 *          on the stage; number counters update textContent in an onUpdate (cheap at 60fps).
 *          Scrub smoothing ("scrub: 0.8") is enough; do not add heavy filters.
 *          Resize handling: invalidateOnRefresh + function-based values; no manual resize listeners.
 * REDUCED  matchMedia skips all tweens and the pin. The static DOM is already the final readable
 *          state: all panels visible in normal flow, counters show final values via defaultValue.
 * A11Y     No scroll-jacking: native scroll must always win. Stage is not focus-trapped; provide
 *          a skip link to the section after it. aria-hidden on decorative counters; the real
 *          metric text exists in DOM ("84%"). Reduced/mobile gets the same content.
 * MISTAKES Pinning a translated ancestor; animating the pinned node; forgetting end/invalidate
 *          with font loading; starting pins before images above have dimensions; relying on
 *          `once` while scrubbing; making the section 400vh for 2 sentences.
 */
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EASE } from "./tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CHAPTERS = [
  { n: "01", title: "Listen", copy: "We map the story before a single pixel moves. Every scroll beat earns its place." },
  { n: "02", title: "Compose", copy: "One focal idea per viewport. Everything else is timing, spacing and restraint." },
  { n: "03", title: "Tune", copy: "We profile on mid-range phones, then remove until it feels inevitable." },
];

export function PinnedChapter() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop + motion allowed = pinned scrub. Everything else = static reading flow.
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        root.current?.classList.add("is-enhanced");
        const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", root.current);
        const rail = root.current!.querySelector<HTMLElement>("[data-rail-fill]");
        const count = root.current!.querySelector<HTMLElement>("[data-metric]");
        const counter = { value: 0 };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=160%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Stage the three panels across the scrub. Panels start stacked absolutely.
        tl.set(panels, { autoAlpha: 0, yPercent: 6 })
          .to(panels[0], { autoAlpha: 1, yPercent: 0, duration: 0.2, ease: EASE.out }, 0)
          .to(rail, { scaleY: 1, duration: 1 }, 0)
          .to(panels[0], { autoAlpha: 0, yPercent: -6, duration: 0.12, ease: EASE.in }, 0.28)
          .to(panels[1], { autoAlpha: 1, yPercent: 0, duration: 0.16, ease: EASE.out }, 0.32)
          .to(panels[1], { autoAlpha: 0, yPercent: -6, duration: 0.12, ease: EASE.in }, 0.6)
          .to(panels[2], { autoAlpha: 1, yPercent: 0, duration: 0.16, ease: EASE.out }, 0.64)
          .to(counter, {
            value: 84,
            duration: 0.35,
            onUpdate: () => {
              if (count) count.textContent = String(Math.round(counter.value));
            },
          }, 0.5);

        return () => {
          root.current?.classList.remove("is-enhanced");
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="r03-pin" aria-labelledby="r03-heading">
      <div ref={stage} className="r03-stage">
        <header className="r03-head">
          <p className="r03-eyebrow">Method / three movements</p>
          <h2 id="r03-heading" className="r03-title">
            Scroll is a timeline you don’t control.
          </h2>
        </header>

        <div className="r03-body">
          <div className="r03-panels">
            {CHAPTERS.map((c, i) => (
              <article key={c.n} className={i === 0 ? "r03-panel is-static-first" : "r03-panel"} data-panel={i}>
                <span className="r03-num">{c.n}</span>
                <h3 className="r03-h3">{c.title}</h3>
                <p className="r03-copy">{c.copy}</p>
                {i === 2 && (
                  <div className="r03-metric">
                    <span data-metric aria-hidden="true">
                      84
                    </span>
                    <span aria-hidden="true">%</span>
                    <span className="r03-metric-label">median scroll budget used</span>
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="r03-rail" aria-hidden="true">
            <span data-rail-fill className="r03-rail-fill" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* Notes
 * - Without JS, all panels render stacked (CSS .r03-panel is static by default; absolute
 *   stacking is enabled only under a `.has-js` + desktop media query, or by GSAP's
 *   immediateRender). Keep the no-JS flow readable.
 * - For one-off entrance effects rather than continuous scrub, use ScrollTrigger.batch()
 *   or toggleActions "play none none reverse" with once:true instead of scrub.
 */
