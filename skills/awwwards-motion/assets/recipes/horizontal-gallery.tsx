/**
 * 05 — Horizontal scroll gallery pinned with ScrollTrigger
 * Stack: GSAP ScrollTrigger | Vanilla: identical, one section per page
 * CSS: css/patterns.css (r05)
 *
 * PURPOSE  Turn a wide row of project cards into a horizontal journey controlled by
 *          vertical scroll, without scroll-jacking.
 * BEST FOR 4–8 portfolio pieces, case-study chapters, product timeline.
 * AVOID    More than ~8 cards or very long cards (end distance becomes 5–8 screens);
 *          when native horizontal swipe (overflow-x + scroll-snap) is sufficient;
 *          mixing with CSS scroll-snap on the same page scroll; nesting inside another pin.
 * CHOREO   Measure distance = track.scrollWidth - viewport.clientWidth (function-based so
 *          invalidateOnRefresh recomputes it after resize/font load).
 *          start "top top"; end () => "+=" + distance; pin section; scrub 0.9;
 *          anticipatePin 1; invalidateOnRefresh true.
 *          Track timeline (ease none): x: 0 → -distance over the whole pin.
 *          Optional within the same timeline: first card image scale 1.08→1 over 0–0.15;
 *          end cap text fades in over 0.9–1.0. Keep everything on one timeline.
 * PERF     Compositor transform on a single track element. Never animate `left`.
 *          Pin adds a pin-spacer; keep section's layout stable. Read scrollWidth only inside
 *          function-based values (not in scroll callbacks). Images: explicit width/height,
 *          loading="lazy" for off-screen cards, decoding="async".
 * REDUCED  matchMedia only pins for `(prefers-reduced-motion: no-preference) and (min-width: 768px)`.
 *          Below 768px or reduced motion, CSS gives a native horizontal scroller with
 *          `scroll-snap-type: x proximity` and visible scrollbar; same DOM, no JS changes.
 * A11Y     Keep cards as a list with accessible names. The native fallback is keyboard-scrollable;
 *          for the pinned version ensure a "skip gallery" link precedes it and focus outlines are
 *          visible. Do not set tabindex on the track. Cards off-screen horizontally remain
 *          tabbable — acceptable for 4–8 items, or set `inert` on cards past the active range.
 * MISTAKES Hard-coded pixel scroll distance; not refreshing ScrollTrigger after images load;
 *          pinning the track instead of the section; using xPercent when cards differ in width;
 *          combining with Lenis + ScrollSmoother at the same time (choose one smoother);
 *          forgetting `overflow: hidden` on the viewport in the pinned mode.
 */
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EASE } from "./tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Work = { id: string; title: string; tag: string; image?: string };

export function HorizontalGallery({ items }: { items: Work[] }) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        const trackEl = track.current!;
        const viewportEl = viewport.current!;

        const distance = () => Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to(trackEl, { x: () => -distance() }, 0);
        // Small in-scrub accent: first image settles while the track starts moving.
        const firstImg = trackEl.querySelector<HTMLElement>("[data-card-image]");
        if (firstImg) tl.fromTo(firstImg, { scale: 1.08 }, { scale: 1, duration: 0.2, ease: EASE.out }, 0);

        // Fonts or lazy images can change card widths after first paint.
        const refresh = () => ScrollTrigger.refresh();
        document.fonts?.ready.then(refresh).catch(() => {});
        return () => {
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} className="r05-gallery" aria-labelledby="r05-heading">
      <header className="r05-head">
        <p className="r05-eyebrow">Selected work</p>
        <h2 id="r05-heading" className="r05-title">
          Scroll down to move sideways.
        </h2>
        <a className="r05-skip" href="#after-gallery">
          Skip gallery
        </a>
      </header>

      <div ref={viewport} className="r05-viewport">
        <ul ref={track} className="r05-track">
          {items.map((item, i) => (
            <li key={item.id} className="r05-card">
              <a href={`/work/${item.id}`} className="r05-cardLink">
                <div className="r05-cardMedia">
                  {item.image ? (
                    <img
                      data-card-image={i === 0 ? "" : undefined}
                      src={item.image}
                      alt=""
                      width={960}
                      height={1200}
                      loading={i < 2 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  ) : (
                    <span className="r05-placeholder" aria-hidden="true" />
                  )}
                </div>
                <div className="r05-cardMeta">
                  <span className="r05-cardNum" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="r05-cardTag">{item.tag}</span>
                  <h3 className="r05-cardTitle">{item.title}</h3>
                </div>
              </a>
            </li>
          ))}
          <li className="r05-end" aria-hidden="true">
            <span>More soon</span>
          </li>
        </ul>
      </div>
      <div id="after-gallery" className="r05-anchor" />
    </section>
  );
}

/* Notes
 * - If you use Lenis for smooth scrolling, keep its ticker integration (references/02-scroll-architecture.md);
 *   do NOT also create ScrollSmoother. ScrollTrigger + Lenis still use native scroll, so
 *   no scrollerProxy is needed.
 * - With ScrollSmoother instead of Lenis: wrap page in #smooth-wrapper > #smooth-content and
 *   keep this code unchanged; effects: true is optional.
 * - On route unmount, useGSAP reverts pins and restores the spacer automatically.
 */
