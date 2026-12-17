/**
 * 17 — Page transition: vertical curtain overlay (Next.js App Router)
 * Stack: next/navigation + GSAP timeline | Vanilla: SPA router hooks or MPA cross-document CSS
 * CSS: css/patterns.css (r17.cs not needed; inline overlay classes) + css/view-transitions.css
 *
 * PURPOSE  Mask the route change with a branded curtain: panels rise to cover the viewport,
 *          the new route renders underneath, panels lift away revealing the new page — no
 *          flash of mismatched old/new content, no exit animation needed on the old page.
 * BEST FOR Portfolios, studio sites, case-study indexes where routes share layout and a
 *          consistent header; small sites where a full-screen branded beat is welcome.
 * AVOID    Fast back-and-forth navigation (0.9s cover feels slow if repeated); when browser
 *          back/forward dominates (this only intercepts primary clicks — back/forward stays
 *          native and instant); when View Transitions can do the job with less JS (shared-element-view-transition.tsx).
 * CHOREO   Cover (click): guard same-path, modified clicks, busy lock. Panels start at yPercent 100
 *          and translate to 0: duration 0.55s, expo.inOut, stagger 0.05 (4 panels → 0.70s).
 *          At cover completion: router.push(href) while curtain is opaque.
 *          Reveal (on pathname change, sessionStorage flag): panels → yPercent -100,
 *          duration 0.65s, expo.inOut, stagger 0.045 (0.79s total). Scroll locked during both.
 *          After reveal: unlock, focus <main id="main" tabIndex={-1}> with preventScroll, clear flag.
 *          Total perceived transition on a fast route: ~1.3s; if route takes longer, curtain
 *          simply waits — which is the honest loading state.
 * PERF     Four fixed full-height panels, transform only. Wait for route change, never fake it
 *          with a fixed timeout. Keep overlay pointer-events: auto only while covering/revealing.
 * REDUCED  useReducedMotion(): links call router.push() directly; no overlay, no lock, no delay.
 *          Also apply `@media (prefers-reduced-motion: reduce)` to disable the CSS transition
 *          on any non-intercepted navigation remnants.
 * A11Y     Overlay is aria-hidden and not focusable; it has pointer-events while moving so
 *          clicks don't land on a page that's about to disappear. Focus moves to <main> after
 *          reveal so screen reader/keyboard users start at the new content. Route change still
 *          announces new page title (Next handles metadata). Keyboard users activating a link
 *          with Enter get the same cover/reveal as pointer users. Never trap focus on the overlay.
 * MISTAKES Not guarding same-path clicks (curtain covers and never reveals); not restoring
 *          sessionStorage flag on bfcache restore / failed navigation; pushing before cover
 *          completes (old page flashes away); locking body overflow and forgetting to restore
 *          on unmount; ignoring back/forward (native, instant, no curtain — fine, just ensure
 *          overlay isn't left mid-state if the user navigates during reveal).
 */
"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { useReducedMotion } from "motion/react";
import { EASE, STAGGER } from "./tokens";

const COVER_KEY = "r17-curtain-covered";
const PANELS = 4;

/** Client Component: mount once in your root layout so it persists across routes. */
export function RouteCurtain() {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);

  // Reveal whenever the pathname changes after a covered navigation.
  useEffect(() => {
    const el = overlay.current;
    if (!el) return;

    const stored =
      typeof window !== "undefined" && window.sessionStorage.getItem(COVER_KEY) === "1";
    if (!stored) return;
    window.sessionStorage.removeItem(COVER_KEY);

    const panels = el.querySelectorAll<HTMLElement>(".r17-panel");
    const tl = gsap.timeline({
      defaults: { ease: EASE.expoInOut },
      onComplete: () => {
        gsap.set(el, { pointerEvents: "none" });
        document.documentElement.style.overflow = "";
        document.getElementById("main")?.focus({ preventScroll: true });
        // Keep panels parked below the viewport for the next cover.
        gsap.set(panels, { yPercent: 100 });
      },
    });
    tl.set(panels, { yPercent: 0 }).to(panels, {
      yPercent: -100,
      duration: 0.65,
      stagger: STAGGER.panels,
    });

    return () => {
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, [pathname]);

  return (
    <div ref={overlay} className="r17-overlay" aria-hidden="true">
      {Array.from({ length: PANELS }, (_, i) => (
        <div key={i} className="r17-panel" />
      ))}
    </div>
  );
}

/**
 * Use this in place of next/link for primary internal navigation.
 * `router` is available here because this is a Client Component.
 */
export function CurtainLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion() ?? false;
  const busy = useRef(false);

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab etc.
    e.preventDefault();
    if (href === pathname || busy.current) return;

    if (reduce) {
      router.push(href); // no curtain, no scroll lock, no delay
      return;
    }

    busy.current = true;
    const el = document.querySelector<HTMLElement>(".r17-overlay");
    const panels = el ? Array.from(el.querySelectorAll<HTMLElement>(".r17-panel")) : [];
    if (!el || panels.length === 0) {
      router.push(href);
      busy.current = false;
      return;
    }

    document.documentElement.style.overflow = "hidden";
    gsap.killTweensOf(panels);
    gsap.set(el, { pointerEvents: "auto" });
    gsap
      .timeline({
        defaults: { ease: EASE.expoInOut },
        onComplete: () => {
          window.sessionStorage.setItem(COVER_KEY, "1");
          router.push(href);
          // busy stays true until this component unmounts/rerenders; the overlay blocks clicks.
        },
      })
      .set(panels, { yPercent: 100 })
      .to(panels, { yPercent: 0, duration: 0.55, stagger: STAGGER.panels });
  };

  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}

/* Notes
 * - Mount <RouteCurtain /> once in app/layout.tsx; give <main id="main" tabIndex={-1}> there.
 * - If router.push fails/rejects (rare), clear COVER_KEY and pointerEvents in a catch so the
 *   overlay never strands the user. A route that never changes pathname (same-route query
 *   changes) won't trigger the reveal effect — use CurtainLink only for pathname changes.
 * - bfcache: add a `pageshow` listener that clears COVER_KEY and resets overflow/pointerEvents
 *   if persisted === true, for the case where a user backs out mid-cover.
 * - For tab-order a11y, the link is a real <a href> so middle-click/cmd-click/new-tab work.
 */
