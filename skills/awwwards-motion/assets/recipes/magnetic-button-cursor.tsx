/**
 * 19 — Magnetic buttons + labelled cursor follower
 * Stack: motion/react useMotionValue/useSpring (pointer-only) | Vanilla: motion's animate() / springs
 * CSS: css/patterns.css (r19)
 *
 * PURPOSE  Make primary CTAs feel physically attracted to the pointer (small, bounded pull),
 *          and replace the OS cursor over a showcase area with a labelled follower.
 * BEST FOR One primary CTA per view; a gallery/hero canvas with data-cursor labels ("View", "Drag").
 * AVOID    Every button (novelty fatigue); form controls, text links, nav; touch-first UIs
 *          (guard with hover:hover + pointer:fine); when native cursor is needed for precision.
 * CHOREO   MagneticButton (only when fine pointer + motion allowed):
 *          onPointerMove: dx = clientX - centerX, dy = clientY - centerY;
 *          clamp dx/dy to a radius (default 28px); target = dx * strength (0.35), dy * 0.35.
 *          Spring: stiffness 420, damping 32, mass 0.6 → settles in ~0.25s, no wobble.
 *          onPointerLeave: target 0,0. whileTap: scale 0.97.
 *          CursorFollower: springs follow raw pointer with stiffness 420/damping 32; position
 *          is set on the outer layer (fixed, left/top 0) with x/y MotionValues, inner dot is
 *          centered with translate(-50%,-50%). Label swaps when hovering [data-cursor="…"];
 *          size pulses 40px → 84px; 0.2s ease on width/height or scale spring.
 * PERF     Pointer events are high-frequency: no React state on pointermove except when
 *          crossing into/out of a labelled zone. Springs write transforms directly through
 *          MotionValues — zero re-renders. Follower is position: fixed; will-change: transform.
 * REDUCED  useReducedMotion(): magnetic pull off (button acts normally), follower not rendered;
 *          native OS cursor returns. No cursor-hiding CSS is applied globally.
 * A11Y     Button is a real <button> with visible :focus-visible ring; magnetic transform resets
 *          on blur. Follower is aria-hidden, pointer-events: none, never required to understand
 *          an action. Never use `cursor: none` without the follower actually mounted — and only
 *          inside the showcase region, not on the whole page. Labels are decorative duplicates
 *          of visible link text or aria-labels.
 * MISTAKES Creating motion values inside render/state; updating state every pointermove; huge
 *          pull distances that make clicking hard; follower intercepting clicks; showing a custom
 *          cursor on touch; forgetting pointercancel/leave (button stays offset after a drag).
 */
"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { SPRING } from "./tokens";

/** True only on devices with a hover-capable fine pointer (mouse/trackpad). */
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

type MagneticProps = Omit<ComponentProps<typeof motion.button>, "style"> & {
  children: ReactNode;
  /** 0.15 subtle, 0.35 default, 0.6 playful. */
  strength?: number;
  /** Maximum pull in px. */
  radius?: number;
};

export function MagneticButton({ children, strength = 0.35, radius = 28, ...rest }: MagneticProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion() ?? false;
  const fine = useFinePointer();
  const enabled = fine && !reduce;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, SPRING.pointer);
  const y = useSpring(my, SPRING.pointer);

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    mx.set(Math.max(-radius, Math.min(radius, dx)) * strength);
    my.set(Math.max(-radius, Math.min(radius, dy)) * strength);
  };

  const release = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      className="r19-magnetic"
      style={enabled ? { x, y } : undefined}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
      onPointerMove={onPointerMove}
      onPointerLeave={release}
      onPointerCancel={release}
      onBlur={release}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

type CursorState = { label: string; visible: boolean };

export function CursorFollower({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion() ?? false;
  const fine = useFinePointer();
  const enabled = fine && !reduce;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, SPRING.pointer);
  const sy = useSpring(y, SPRING.pointer);
  const [cursor, setCursor] = useState<CursorState>({ label: "", visible: false });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-cursor]") : null;
      const label = target?.dataset.cursor ?? "";
      const visible = Boolean(target);
      // Only re-render when crossing a zone boundary or changing label.
      setCursor((prev) => (prev.label === label && prev.visible === visible ? prev : { label, visible }));
    };
    const hide = () => setCursor((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, [enabled, x, y]);

  return (
    <>
      {children}
      {enabled && (
        <motion.div
          className="r19-follower"
          aria-hidden="true"
          style={{ x: sx, y: sy }}
          animate={{
            opacity: cursor.visible ? 1 : 0,
            scale: cursor.visible ? 1 : 0.6,
          }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="r19-followerInner">{cursor.label}</span>
        </motion.div>
      )}
    </>
  );
}

/* Example usage:
 *
 * <CursorFollower>
 *   <section className="r19-showcase">
 *     <MagneticButton data-cursor="Open" onClick={open}>Start a project</MagneticButton>
 *     <a href="/work" data-cursor="View">View work</a>
 *   </section>
 * </CursorFollower>
 *
 * CSS essentials:
 *   .r19-showcase { cursor: none; }            // only inside zones that always show the follower
 *   .r19-showcase a, .r19-showcase button { cursor: none; }
 *   .r19-follower { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 60;
 *                   display: grid; place-items: center; width: 76px; height: 76px;
 *                   margin: -38px 0 0 -38px; border-radius: 999px; color: #fff;
 *                   background: #111; mix-blend-mode: difference; }
 *   .r19-followerInner { font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; }
 */
