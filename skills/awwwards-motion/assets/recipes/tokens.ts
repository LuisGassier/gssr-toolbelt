/**
 * Motion tokens for the awwwards-motion pattern library.
 * Verified against gsap@3.15.1, motion@15.0.3, lenis@1.3.31 (Dec 2026).
 *
 * GSAP and Motion do not share easing strings, so the two vocabularies are
 * exported separately but numerically aligned where possible.
 */

/** Seconds. GSAP durations are seconds; CSS uses milliseconds in patterns.css. */
export const DUR = {
  micro: 0.18, // hover / press feedback
  fast: 0.32, // small UI state change
  base: 0.6, // one element or one line group
  slow: 1.0, // media reveal, section handoff
  hero: 1.2, // above-the-fold entrance only
} as const;

/** GSAP easing strings (power/expo/back family). */
export const EASE = {
  out: "power3.out",
  outSoft: "power2.out",
  in: "power2.in",
  inOut: "power3.inOut",
  expoOut: "expo.out",
  expoInOut: "expo.inOut",
} as const;

/** CSS cubic-bezier equivalents for the few places CSS transitions are used. */
export const CSS_EASE = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)", // ~ power3.out
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)", // ~ power3.inOut
  expoOut: "cubic-bezier(0.16, 1, 0.3, 1)",
  overshoot: "cubic-bezier(0.34, 1.56, 0.64, 1)", // pointer-only micro-interaction
} as const;

/** Motion cubic-bezier tuple (expo-out-like). */
export const MOTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Motion spring presets. Springs are for pointer-driven, interruptible motion. */
export const SPRING = {
  pointer: { type: "spring", stiffness: 420, damping: 32, mass: 0.6 },
  soft: { type: "spring", stiffness: 180, damping: 24, mass: 0.8 },
  gentle: { type: "spring", stiffness: 120, damping: 22, mass: 1 },
} as const;

/** Shared stagger guidance, in seconds. */
export const STAGGER = {
  lines: 0.075,
  words: 0.028,
  cards: 0.06,
  panels: 0.045,
} as const;
