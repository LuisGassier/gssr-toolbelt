/**
 * 00 — Stack integration: Lenis 1.3 smooth scroll + GSAP ScrollTrigger in Next.js App Router
 * Stack: lenis/react + gsap + ScrollTrigger | Vanilla: new Lenis() + ticker.add + lenis.on
 * CSS: import "lenis/dist/lenis.css" once in your root layout/globals (not shown here to keep
 *      this file pure TSX). Also register html.lenis via Lenis' own class handling.
 *
 * PURPOSE  One rAF clock for smooth scrolling and every ScrollTrigger on the page, with Lenis'
 *          built-in reduced-motion handling and native-scroll semantics (sticky, anchors, a11y).
 * BEST FOR Marketing sites and portfolio experiences that want inertial wheel scrolling.
 * AVOID    Stacking with ScrollSmoother (pick ONE). Skip Lenis entirely if native scroll is fine —
 *          it is a progressive enhancement, not a requirement for any recipe here.
 * CHOREO   autoRaf: false (we drive raf from gsap.ticker); gsap.ticker.add(t => lenis.raf(t*1000));
 *          gsap.ticker.lagSmoothing(0); lenis.on("scroll", ScrollTrigger.update).
 *          Lenis options: lerp 0.1 (or duration 1.2 + easing), smoothWheel true (default),
 *          syncTouch false (default: native touch scrolling is better), anchors true,
 *          respectReducedMotion true (default: smoothing disabled automatically and live-updated),
 *          autoResize true (default, ResizeObserver), autoToggle false.
 * PERF     ticker drives raf once per frame; lagSmoothing(0) prevents GSAP from "skipping" time
 *          during frame drops (which would desync scrubbed ScrollTriggers). Lenis uses native
 *          scroll so ScrollTrigger needs NO scrollerProxy. Safari is capped to ~60fps smooth
 *          scroll (Lenis README limitation) and low power mode can drop to 30fps.
 * REDUCED  Lenis 1.3 forces lerp=1 and instant programmatic scrolls when prefers-reduced-motion
 *          is set; it keeps running so scroll-synced visuals stay intact. Do not opt out with
 *          respectReducedMotion: false unless you also implement your own reduced-motion path.
 * A11Y     Native scrollbar, keyboard arrows/PageDown/Space, focus scrolling and position: sticky
 *          keep working. scroll-behavior: smooth in CSS fights Lenis and ScrollTrigger scrolling
 *          — set scroll-behavior: auto. Nested scrollers: add data-lenis-prevent to modals,
 *          code blocks, maps, carousels; or pass prevent: (node) => node.id === "my-modal".
 * MISTAKES Using autoRaf: true together with gsap.ticker.add (double raf -> 2x speed);
 *          calling lagSmoothing(0) without wiring Lenis to the ticker; initializing Lenis and
 *          ScrollSmoother together; forgetting cleanup on route unmount; setting CSS
 *          scroll-snap-type on the root scroller (Lenis v1 does not support it — use lenis/snap
 *          or native scroll); missing lenis.css (causes overflow bugs when stopped/locked).
 */
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Mount once at the top of app/layout.tsx (inside <body>), wrapping {children}.
 * In Next.js, scroll restoration on navigation is native; call lenis.reset() only if you add
 * a client-side router that restores scroll itself.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const lenis = lenisRef.current?.lenis;
    // gsap.ticker passes seconds; Lenis.raf expects milliseconds.
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Keep ScrollTrigger's internal progress in sync with Lenis' smoothed position.
    lenis?.on("scroll", ScrollTrigger.update);

    // Fonts/images/layout shifts after mount: recompute start/end once things settle.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      lenis?.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33); // restore GSAP defaults: threshold, adjustedLag (ms)
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false, // required: we drive Lenis from GSAP's ticker
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        anchors: { offset: 0 }, // smooth-scroll in-page anchors; or anchors: true
        // respectReducedMotion is true by default in 1.3.x; stated here for clarity.
        respectReducedMotion: true,
        autoResize: true,
        allowNestedScroll: false, // prefer data-lenis-prevent on specific scrollers (cheaper)
      }}
    >
      {children}
    </ReactLenis>
  );
}

/* ScrollSmoother alternative (choose ONE, never both):
 *
 *   const smoother = ScrollSmoother.create({
 *     wrapper: "#smooth-wrapper", content: "#smooth-content",
 *     smooth: 1, effects: true, smoothTouch: 0.1,  // smoothTouch 0 means no touch smoothing
 *   });
 *   // in React: create inside useGSAP(() => { ... }, { scope: wrapperRef }); cleanup via context.
 *   // position: fixed elements must live OUTSIDE #smooth-wrapper (content is transformed).
 *   // html/body should not also scroll; wrapper is the viewport, native scrollbar remains.
 *
 * Vanilla Lenis + GSAP:
 *   const lenis = new Lenis({ autoRaf: false });       // or { autoRaf: true } and NO ticker.add
 *   lenis.on("scroll", ScrollTrigger.update);
 *   gsap.ticker.add((time) => lenis.raf(time * 1000));
 *   gsap.ticker.lagSmoothing(0);
 *   // cleanup: lenis.off("scroll", ScrollTrigger.update); lenis.destroy(); ticker.remove...
 *
 * hooks available anywhere under <ReactLenis root>: useLenis(callback?, deps?, priority?) returns
 * the Lenis instance (or null before mount). Methods: scrollTo(target, opts), stop(), start(),
 * lock(), unlock(), reset(), resize(), destroy(). stop() pauses scroll (used by preloaders/modals);
 * lock() blocks gestures while scrollTo/keyboard/scrollbar still work.
 */
