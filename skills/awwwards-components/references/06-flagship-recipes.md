# Flagship Recipes — 10 Build-Ready Original Components

## Contents

- 1. SplitLinesReveal — masked line rise
- 2. ScrambleText — decode-on-view
- 3. MagneticButton — pointer-aware CTA
- 4. SpotlightCard — pointer-lit surface + hairline ring
- 5. TiltCard — 3D tilt with glare (pointer-fine only)
- 6. InfiniteMarquee — seamless loop with pause & static fallback
- 7. CardStack — draggable, keyboard-accessible card deck
- 8. SlidingTabs — measured pill indicator + APG keyboard
- 9. ImageDistortionCard — GPU ripple with CSS/image fallback
- 10. DockNav — magnifying accessible navigation
  - Recipe selection notes

Ten self-contained, original recipes covering the most requested signature components. Stack
assumptions: **React 19**, TypeScript strict, `'use client'` where hooks are used, Tailwind CSS
v4 for layout/spacing utilities, `motion/react` only in recipe 1 (all others are zero-dependency
React + CSS). Brand values are read from CSS variables with safe fallbacks — override on `:root`
or per instance:

```css
:root {
  --ink: oklch(0.18 0.012 70);
  --surface: oklch(0.985 0.006 85);
  --accent: oklch(0.62 0.21 32);
  --accent-ink: oklch(0.99 0.005 85);
  --radius-card: 22px;
}
```

Each recipe is one file; copy it into your components folder. They intentionally share no
local helper package (a 3-line `cn` is inlined). Swap Tailwind utilities for CSS Modules if
the project is not on Tailwind — the CSS variables and logic stay identical.

---

## 1. SplitLinesReveal — masked line rise

**Signature:** each explicit line rises through an overflow clip with a tight expo-out stagger,
once, when the heading enters view. Splitting is done by the caller via `lines[]` (stable for
SSR, i18n and responsive wraps) — no DOM measurement, no font-load race.

```tsx
'use client';

import { motion, useInView, useReducedMotion, type Variants } from 'motion/react';
import { useRef, type ElementType } from 'react';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export interface SplitLinesRevealProps {
  /** One string per visual line. Keep each line short and intentional. */
  lines: readonly string[];
  as?: ElementType;
  /** Delay before the first line, in ms. */
  delay?: number;
  /** Seconds between lines. */
  stagger?: number;
  /** Seconds for one line to settle. */
  duration?: number;
  once?: boolean;
  className?: string;
  lineClassName?: string;
}

export function SplitLinesReveal({
  lines,
  as: Tag = 'h2',
  delay = 80,
  stagger = 0.08,
  duration = 0.72,
  once = true,
  className,
  lineClassName,
}: SplitLinesRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once, amount: 0.35, margin: '0px 0px -10% 0px' });
  const show = Boolean(reduce) || inView;

  const container: Variants = {
    hidden: {},
    show: { transition: { delayChildren: delay / 1000, staggerChildren: stagger } },
  };
  const line: Variants = {
    hidden: { y: '112%' },
    show: { y: '0%', transition: { duration, ease: EASE } },
  };

  return (
    <Tag ref={ref} aria-label={lines.join(' ')} className={cn('aw-split block text-balance', className)}>
      <noscript>
        <style>{`.aw-split [data-split-inner]{transform:none!important}`}</style>
      </noscript>
      <motion.span
        className="block"
        aria-hidden="true"
        variants={container}
        initial={reduce ? false : 'hidden'}
        animate={show ? 'show' : 'hidden'}
      >
        {lines.map((text, index) => (
          <span
            key={`${index}-${text}`}
            className={cn('block overflow-hidden pb-[0.12em] -mb-[0.12em]', lineClassName)}
          >
            <motion.span data-split-inner="" className="block will-change-transform" variants={line}>
              {text}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
```

**Usage**
```tsx
<SplitLinesReveal
  as="h1"
  lines={['Bold brands are', 'built in the open.']}
  className="text-[clamp(2.6rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]"
/>
```
**Props:** `lines*`, `as='h2'`, `delay=80`, `stagger=0.08`, `duration=0.72`, `once=true`, `className`, `lineClassName`.
**A11y/motion/perf:** heading gets the complete text via `aria-label`, animated spans `aria-hidden`; reduced motion renders `initial={false}` (final position, no transform); only `transform` animates; one `IntersectionObserver` via `useInView`. A `<noscript>` rule resets the inline transform so the text is visible without JS (the heading is still named by `aria-label`).
**Agnostic spec:** heading with overflow-clipped line wrappers; each line `translateY(112%→0)`, 720ms `cubic-bezier(.22,1,.36,1)`, stagger 80ms + delay 80ms, on 35% in view once; reduced motion/static no transform; no JS = plain text.

---

## 2. ScrambleText — decode-on-view

**Signature:** glyphs flicker through a character set left-to-right and lock onto real characters with an expo-out reveal; deterministic noise (seeded hash, no `Math.random`) so SSR/hydration and repeated runs are stable. Works on mount, once on in-view, or on hover/focus.

```tsx
'use client';

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ElementType,
} from 'react';

const NOISE = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+<>/\\[]{}';
const KEEP = /[\s.,!?;:'"()\-–—]/;

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

/** Stable 0..1 hash; avoids Math.random so frames are reproducible. */
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export interface ScrambleTextProps {
  text: string;
  as?: ElementType;
  /** Total decode time in ms. */
  duration?: number;
  trigger?: 'view' | 'mount' | 'hover';
  className?: string;
  onComplete?: () => void;
}

export function ScrambleText({
  text,
  as: Tag = 'span',
  duration = 900,
  trigger = 'view',
  className,
  onComplete,
}: ScrambleTextProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const outRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef(0);
  const seedRef = useRef(1);
  const runRef = useRef<() => void>(() => {});
  const completeRef = useRef(onComplete);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const out = outRef.current;
    if (!out) return;
    cancelAnimationFrame(rafRef.current);
    out.textContent = text;
    if (reduce) return;

    const run = () => {
      cancelAnimationFrame(rafRef.current);
      const chars = Array.from(text);
      const start = performance.now();
      const seed = seedRef.current++;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const reveal = Math.floor(eased * chars.length);
        const wave = Math.floor(now / 48);
        let frame = '';
        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          if (i < reveal || KEEP.test(ch)) frame += ch;
          else frame += NOISE[Math.floor(hash(seed * 31 + i * 7 + wave) * NOISE.length)];
        }
        out.textContent = frame;
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
        else {
          out.textContent = text;
          completeRef.current?.();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };
    runRef.current = run;

    if (trigger === 'mount') {
      run();
      return () => cancelAnimationFrame(rafRef.current);
    }
    if (trigger === 'view') {
      const root = rootRef.current;
      if (!root) return;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              io.disconnect();
              run();
            }
          }
        },
        { threshold: 0.45 },
      );
      io.observe(root);
      return () => {
        io.disconnect();
        cancelAnimationFrame(rafRef.current);
      };
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [text, duration, trigger, reduce]);

  const replay = () => {
    if (trigger === 'hover' && !reduce) runRef.current();
  };

  return (
    <Tag
      ref={rootRef}
      className={cn('inline-block', className)}
      onPointerEnter={trigger === 'hover' ? replay : undefined}
      onFocus={trigger === 'hover' ? replay : undefined}
    >
      <span className="sr-only">{text}</span>
      <span ref={outRef} aria-hidden="true" className="tabular-nums">
        {text}
      </span>
    </Tag>
  );
}
```

**Usage**
```tsx
<ScrambleText
  as="span"
  trigger="view"
  text="SYSTEM / READY"
  className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]"
/>
```
**Props:** `text*`, `as='span'`, `duration=900`, `trigger='view'|'mount'|'hover'`, `className`, `onComplete`.
**A11y/motion/perf:** final text is an sr-only twin; the animated copy is `aria-hidden`; spaces/punctuation lock immediately so word shape stays readable; reduced motion never starts (static final text); hover replays on focus too; single rAF, cancelled on unmount/text change; one IO unobserved after trigger. Not a live region.
**Agnostic spec:** wrapper with sr-only final string + `aria-hidden` visual span; on trigger, over 900ms compute eased reveal count (`1-(1-t)^3`), replace unrevealed non-punctuation chars with noise glyph indexed by hash(seed+i+floor(now/48)), commit via `textContent` per frame; reduced motion = no run; cleanup rAF/IO.

---

## 3. MagneticButton — pointer-aware CTA

**Signature:** the button leans toward the cursor within a gravitational field (strength 0.32, clamped ±16px, lerped 0.18/frame) and springs home; keyboard focus never moves; touch/reduced motion keep it still. Renders `<a>` with `href` or `<button>` otherwise.

```tsx
'use client';

import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react';

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

type CommonProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Fraction of pointer offset applied, default 0.32. */
  strength?: number;
  /** Field radius beyond the button edge in px, default 80. */
  radius?: number;
  /** Maximum translation in px, default 16. */
  maxOffset?: number;
  variant?: 'primary' | 'ghost';
};
type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined };
type AnchorProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps | 'href'> & { href: string };
export type MagneticButtonProps = ButtonProps | AnchorProps;

function isAnchor(props: MagneticButtonProps): props is AnchorProps {
  return typeof (props as AnchorProps).href === 'string';
}

export function MagneticButton(props: MagneticButtonProps) {
  const { children, className, style, strength = 0.32, radius = 80, maxOffset = 16, variant = 'primary' } = props;
  const elRef = useRef<HTMLElement | null>(null);
  const setRef = (node: HTMLElement | null) => {
    elRef.current = node;
  };

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || calm) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;

    const render = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      raf = Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05 ? requestAnimationFrame(render) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      // Subtract current translation so the centre stays stable while the element moves.
      const cx = rect.left + rect.width / 2 - x;
      const cy = rect.top + rect.height / 2 - y;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const reach = Math.max(rect.width, rect.height) / 2 + radius;
      const inside = Math.hypot(dx, dy) < reach;
      tx = inside ? Math.max(-maxOffset, Math.min(maxOffset, dx * strength)) : 0;
      ty = inside ? Math.max(-maxOffset, Math.min(maxOffset, dy * strength)) : 0;
      kick();
    };
    const reset = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', reset);
    el.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', reset);
      el.removeEventListener('blur', reset);
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, [radius, strength, maxOffset]);

  const classes = cn(
    'inline-flex select-none items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium tracking-tight',
    'transition-[scale,filter,background-color] duration-150 active:scale-[0.97] will-change-transform',
    'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent,oklch(0.62_0.21_32))]',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    className,
  );
  const variantStyle: CSSProperties =
    variant === 'primary'
      ? {
          background: 'var(--accent, oklch(0.62 0.21 32))',
          color: 'var(--accent-ink, white)',
          boxShadow: '0 14px 34px -18px color-mix(in oklch, var(--accent, oklch(0.62 0.21 32)) 80%, transparent)',
        }
      : {
          border: '1px solid color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 20%, transparent)',
          color: 'var(--ink, oklch(0.18 0.012 70))',
          background: 'transparent',
        };
  const mergedStyle: CSSProperties = { ...variantStyle, ...style };

  if (isAnchor(props)) {
    const rest = Object.fromEntries(
      Object.entries(props).filter(([k]) => !['children', 'className', 'style', 'strength', 'radius', 'maxOffset', 'variant', 'href'].includes(k)),
    ) as unknown as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a ref={setRef} href={props.href} {...rest} className={classes} style={mergedStyle}>
        {children}
      </a>
    );
  }
  const rest = Object.fromEntries(
    Object.entries(props).filter(([k]) => !['children', 'className', 'style', 'strength', 'radius', 'maxOffset', 'variant', 'href'].includes(k)),
  ) as unknown as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button ref={setRef} type={props.type ?? 'button'} {...rest} className={classes} style={mergedStyle}>
      {children}
    </button>
  );
}
```

**Usage**
```tsx
<MagneticButton href="/start" variant="primary">Start a project <span aria-hidden="true">→</span></MagneticButton>
<MagneticButton variant="ghost" onClick={share}>Copy link</MagneticButton>
```
**Props:** `href?` (renders anchor), `variant='primary'|'ghost'`, `strength=0.32`, `radius=80`, `maxOffset=16`, `className`, `style`, native button/anchor props, `children`.
**A11y/motion/perf:** real `<button>`/`<a>` with visible focus ring; pointer effect only on `(hover:hover) and (pointer:fine)` and not reduced motion; `blur` resets so keyboard focus is never displaced; no touch behavior change; single window listener per instance, rAF stops when settled, cleanup on unmount; `active:scale-[0.97]` press feedback.
**Agnostic spec:** button/anchor; state `idle ↔ armed(tracking)` on pointermove within `radius` of edge; target = clamp(delta × .32, ±16px); lerp 0.18/frame on `translate3d`; leave/blur → target 0; skip for coarse pointer or reduced motion; cleanup listener/rAF.

---

## 4. SpotlightCard — pointer-lit surface + hairline ring

**Signature:** one pointer listener writes `--mx/--my` in rAF; two `aria-hidden` layers read them: a soft radial wash inside the card and a 1px masked radial ring on the border. Fades in via `--spot`, hidden on touch, zero React re-render per frame.

```tsx
'use client';

import {
  createElement,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export interface SpotlightCardProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'className'> {
  as?: 'div' | 'article' | 'section' | 'li';
  className?: string;
  children?: ReactNode;
  /** Glow radius inside the card, default 420px. */
  glowSize?: number;
  /** Ring reveal radius, default 280px. */
  ringSize?: number;
}

export function SpotlightCard({
  as = 'div',
  className,
  children,
  glowSize = 420,
  ringSize = 280,
  style,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  const raf = useRef(0);
  const pos = useRef({ x: 0, y: 0 });

  const handleMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    pos.current = { x: event.clientX, y: event.clientY };
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${(pos.current.x - rect.left).toFixed(1)}px`);
      el.style.setProperty('--my', `${(pos.current.y - rect.top).toFixed(1)}px`);
      el.style.setProperty('--spot', '1');
    });
  };

  const handleLeave = () => {
    if (raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }
    ref.current?.style.setProperty('--spot', '0');
  };

  useEffect(() => {
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const baseStyle: CSSProperties = {
    position: 'relative',
    isolation: 'isolate',
    overflow: 'clip',
    borderRadius: 'var(--radius-card, 22px)',
    border: '1px solid color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 12%, transparent)',
    background: 'var(--surface, oklch(0.985 0.006 85))',
    color: 'var(--ink, oklch(0.18 0.012 70))',
    ...style,
  };

  const transition = 'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)';
  const glow: CSSProperties = {
    opacity: 'var(--spot, 0)' as CSSProperties['opacity'],
    transition,
    background: `radial-gradient(${glowSize}px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklch, var(--accent, oklch(0.62 0.21 32)) 16%, transparent), transparent 66%)`,
  };
  const ring: CSSProperties = {
    opacity: 'var(--spot, 0)' as CSSProperties['opacity'],
    transition,
    padding: 1,
    background: `radial-gradient(${ringSize}px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklch, var(--accent, oklch(0.62 0.21 32)) 90%, white 10%), transparent 72%)`,
    WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
  };

  return createElement(
    as,
    {
      ...rest,
      ref,
      className: cn('p-6', className),
      style: baseStyle,
      onPointerMove: handleMove,
      onPointerLeave: handleLeave,
      onPointerCancel: handleLeave,
    },
    <span
      key="glow"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
      style={{ borderRadius: 'inherit', ...glow }}
    />,
    <span
      key="ring"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
      style={{ borderRadius: 'inherit', ...ring }}
    />,
    children,
  );
}
```

**Usage**
```tsx
<SpotlightCard as="article" className="max-w-sm">
  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">01 — Signal</p>
  <h3 className="mt-3 text-2xl font-semibold tracking-tight">Light that follows intent</h3>
  <p className="mt-2 text-sm opacity-75">The ring reads the pointer; the content stays crisp and selectable.</p>
</SpotlightCard>
```
**Props:** `as='div'|'article'|'section'|'li'`, `glowSize=420`, `ringSize=280`, `className`, `children`, HTML attributes.
**A11y/motion/perf:** both light layers `aria-hidden`, `pointer-events-none`, `-z-10` inside `isolate`; content is normal flow; pointer-events never blocked; no spotlight on touch (`pointerType === 'touch'` ignored → stays `--spot:0`); hover light is static (no oscillation) so reduced motion is inherently safe; one rAF-coalesced listener, cleanup on unmount; CSS `color-mix` w/ fallbacks; no `:hover` requirement so keyboard content is unaffected.
**Agnostic spec:** root with `--mx/--my/--spot`; two absolutely positioned `aria-hidden` layers (`pointer-events:none`): inner radial wash, border ring via `mask-composite: exclude`; pointermove → rAF → set vars to pointer offset & `--spot:1`; leave/cancel → `--spot:0`; touch ignored; opacity transition 220ms.

---

## 5. TiltCard — 3D tilt with glare (pointer-fine only)

**Signature:** a perspective wrapper tilts its inner card up to `maxTilt` degrees toward the pointer (rAF-coalesced, 180ms ease-out settle) while a soft glare tracks the pointer; children can lift on Z with `translateZ`. Disabled for touch, reduced motion and keyboard-only interaction.

```tsx
'use client';

import {
  createElement,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export interface TiltCardProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'className'> {
  as?: 'div' | 'article' | 'li';
  children?: ReactNode;
  className?: string;
  /** Max rotation in degrees, default 8. Keep ≤ 10. */
  maxTilt?: number;
  /** Perspective distance in px, default 1000. */
  perspective?: number;
  /** Show pointer glare, default true. */
  glare?: boolean;
}

export function TiltCard({
  as = 'div',
  children,
  className,
  maxTilt = 8,
  perspective = 1000,
  glare = true,
  style,
  ...rest
}: TiltCardProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const raf = useRef(0);
  const enabled = useRef(false);
  const pos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      enabled.current = fine.matches && !calm.matches;
    };
    sync();
    fine.addEventListener('change', sync);
    calm.addEventListener('change', sync);
    return () => {
      fine.removeEventListener('change', sync);
      calm.removeEventListener('change', sync);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const handleMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!enabled.current) return;
    const root = rootRef.current;
    if (!root) return;
    pos.current = { x: event.clientX, y: event.clientY };
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      const inner = innerRef.current;
      if (!inner) return;
      const rect = root.getBoundingClientRect();
      const nx = Math.max(-0.5, Math.min(0.5, (pos.current.x - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (pos.current.y - rect.top) / rect.height - 0.5));
      root.style.setProperty('--mx', `${((pos.current.x - rect.left) / rect.width) * 100}%`);
      root.style.setProperty('--my', `${((pos.current.y - rect.top) / rect.height) * 100}%`);
      root.style.setProperty('--tilt-glare', glare ? '1' : '0');
      inner.style.transform = `rotateX(${(-ny * 2 * maxTilt).toFixed(2)}deg) rotateY(${(nx * 2 * maxTilt).toFixed(2)}deg)`;
    });
  };

  const reset = () => {
    if (raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }
    if (innerRef.current) innerRef.current.style.transform = '';
    rootRef.current?.style.setProperty('--tilt-glare', '0');
  };

  const baseStyle: CSSProperties = {
    perspective: `${perspective}px`,
    borderRadius: 'var(--radius-card, 22px)',
    ...style,
  };

  const inner = (
    <div
      ref={innerRef}
      className="relative h-full rounded-[inherit] transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d] motion-reduce:transition-none"
      style={{
        borderRadius: 'var(--radius-card, 22px)',
        background: 'var(--surface, oklch(0.985 0.006 85))',
        color: 'var(--ink, oklch(0.18 0.012 70))',
        border: '1px solid color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 12%, transparent)',
      }}
    >
      {children}
      {glare && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            mixBlendMode: 'soft-light',
            opacity: 'var(--tilt-glare, 0)' as CSSProperties['opacity'],
            transition: 'opacity 220ms ease-out',
            background:
              'radial-gradient(520px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.55), transparent 60%)',
          }}
        />
      )}
    </div>
  );

  return createElement(
    as,
    {
      ...rest,
      ref: rootRef,
      className: cn('block', className),
      style: baseStyle,
      onPointerMove: handleMove,
      onPointerLeave: reset,
      onPointerCancel: reset,
      onBlurCapture: reset,
    },
    inner,
  );
}
```

**Usage**
```tsx
<TiltCard as="article" className="w-72" maxTilt={7}>
  <div className="p-6 [transform:translateZ(28px)]">
    <span className="text-xs font-mono uppercase tracking-[0.2em]">Edition 04</span>
    <h3 className="mt-8 text-3xl font-semibold tracking-tight">Field Notes</h3>
  </div>
</TiltCard>
```
**Props:** `as='div'|'article'|'li'`, `maxTilt=8`, `perspective=1000`, `glare=true`, `className`, `children`, HTML attributes.
**A11y/motion/perf:** handlers no-op unless fine pointer and no reduced-motion preference (media queries subscribed with cleanup); `blur` and leave reset; transform only, rAF-coalesced, no React state; `translateZ` children require `transform-style: preserve-3d` (inner set); avoid `filter` on tilted content; static/accessible on touch; focus ring should be added by consumers on inner interactive elements (not moved by tilt since reset on blur).
**Agnostic spec:** root `perspective: 1000px`, `--mx/--my/--tilt-glare`; inner card `rotateX(-ny·2·maxTilt) rotateY(nx·2·maxTilt)` where nx/ny are clamped ±.5 pointer deltas; 200ms ease-out transition; glare = soft-light radial gradient at pointer, opacity var; enable only `(hover:hover) and (pointer:fine)` and not reduced motion; leave/blur/cancel resets transform and glare.

---

## 6. InfiniteMarquee — seamless loop with pause & static fallback

**Signature:** measures one group + gap, clones the group only as many times as needed to cover the viewport, animates `translate3d` by exactly one unit (group width + gap) at a constant px/s, pauses on hover/focus-within and offscreen; `< 2` clones are `aria-hidden` + `inert`; reduced motion renders a wrapped static row.

```tsx
'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

export interface InfiniteMarqueeProps {
  children: ReactNode;
  /** Pixels per second, default 64. */
  speed?: number;
  direction?: 'left' | 'right';
  /** Pause while hovered or containing keyboard focus, default true. */
  pauseOnHover?: boolean;
  /** Gap between items (CSS length), default '2.5rem'. */
  gap?: string;
  /** Soft fade at both edges, default true. */
  fade?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function InfiniteMarquee({
  children,
  speed = 64,
  direction = 'left',
  pauseOnHover = true,
  gap = '2.5rem',
  fade = true,
  ariaLabel,
  className,
}: InfiniteMarqueeProps) {
  const reduce = usePrefersReducedMotion();
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState({ copies: 2, duration: 20, distance: 0 });

  useLayoutEffect(() => {
    if (reduce) return;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const group = groupRef.current;
    if (!viewport || !track || !group) return;
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const groupWidth = group.getBoundingClientRect().width;
      if (groupWidth < 1) return;
      const gapPx = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
      const unit = groupWidth + gapPx;
      const copies = Math.min(10, Math.max(2, Math.ceil(viewport.clientWidth / unit) + 2));
      const duration = Math.max(4, unit / Math.max(speed, 1));
      setMetrics((prev) =>
        prev.copies === copies && Math.abs(prev.duration - duration) < 0.05 && Math.abs(prev.distance - unit) < 0.5
          ? prev
          : { copies, duration, distance: unit },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(group);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [reduce, speed]);

  useEffect(() => {
    if (reduce) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        viewport.dataset.inview = entry.isIntersecting ? 'true' : 'false';
      },
      { rootMargin: '80px' },
    );
    io.observe(viewport);
    return () => io.disconnect();
  }, [reduce]);

  if (reduce) {
    return (
      <div
        role={ariaLabel ? 'group' : undefined}
        aria-label={ariaLabel}
        className={cn('flex flex-wrap items-center justify-center', className)}
        style={{ gap }}
      >
        {children}
      </div>
    );
  }

  const trackStyle = {
    gap,
    animation: metrics.distance > 0 ? `aw-marquee ${metrics.duration}s linear infinite` : undefined,
    animationDirection: direction === 'right' ? 'reverse' : 'normal',
    '--aw-marquee-distance': `${metrics.distance}px`,
  } as CSSProperties;

  return (
    <div
      ref={viewportRef}
      role={ariaLabel ? 'group' : undefined}
      aria-label={ariaLabel}
      data-inview="true"
      data-pause={pauseOnHover ? 'true' : 'false'}
      className={cn('aw-marquee relative w-full overflow-clip', className)}
      style={{
        ...({ '--aw-marquee-gap': gap } as CSSProperties),
        maskImage: fade ? 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)' : undefined,
        WebkitMaskImage: fade ? 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)' : undefined,
      }}
    >
      <style>{`@keyframes aw-marquee{to{transform:translate3d(calc(-1 * var(--aw-marquee-distance,50%)),0,0)}}.aw-marquee[data-inview="false"] .aw-track{animation-play-state:paused!important}.aw-marquee[data-pause="true"]:hover .aw-track,.aw-marquee[data-pause="true"]:focus-within .aw-track{animation-play-state:paused}`}</style>
      <div ref={trackRef} className="aw-track flex w-max items-center will-change-transform" style={trackStyle}>
        <div ref={groupRef} className="flex shrink-0 items-center" style={{ gap }}>
          {children}
        </div>
        {Array.from({ length: metrics.copies - 1 }, (_, i) => (
          <div key={i} aria-hidden="true" inert className="flex shrink-0 items-center" style={{ gap }}>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Usage**
```tsx
<InfiniteMarquee ariaLabel="Selected clients" speed={70} gap="3rem">
  {['Northwind', 'Kestrel', 'Meridian', 'Onda', 'Fieldwork'].map((name) => (
    <span key={name} className="text-lg font-medium tracking-tight opacity-70">{name}</span>
  ))}
</InfiniteMarquee>
```
**Props:** `children*`, `speed=64`, `direction='left'`, `pauseOnHover=true`, `gap='2.5rem'`, `fade=true`, `ariaLabel`, `className`.
**A11y/motion/perf:** first group is the real content; clones are `aria-hidden` and `inert` (no duplicate tab stops for links inside); `role="group"` + label optional; pauses on hover/focus-within and offscreen via IO; reduced motion renders one wrapped row; animates transform only; keyframe name is namespaced (`aw-marquee`); duration derived from measured width (constant px/s regardless of content).
**Agnostic spec:** viewport `overflow:clip` + optional mask; track = flex row of one real group + N–1 `aria-hidden`/`inert` clones; N = ceil(viewport / (group+gap)) + 2; keyframes translateX(0 → −(group+gap)) over `(group+gap)/speed` seconds linear infinite, paused on hover/focus-within/offscreen; reduced motion = flex-wrap static; re-measure on ResizeObserver/fonts.

---

## 7. CardStack — draggable, keyboard-accessible card deck

**Signature:** the top card can be dragged left (next) or right (previous) with pointer capture and a clamped threshold (90px), or stepped with real Prev/Next buttons and ←/→ keys; two cards peek behind with scale/translate depth; reduced motion swaps instantly without drag transforms; active card announced via polite live region.

```tsx
'use client';

import { useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

export interface CardStackItem {
  id: string;
  eyebrow?: string;
  title: string;
  body: string;
}

export interface CardStackProps {
  items: readonly CardStackItem[];
  label?: string;
  className?: string;
  onActiveChange?: (item: CardStackItem) => void;
}

const SWIPE_THRESHOLD = 90;
const btnStyle = {
  borderColor: 'color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 18%, transparent)',
  color: 'var(--ink, oklch(0.18 0.012 70))',
} as const;

export function CardStack({ items, label = 'Featured cards', className, onActiveChange }: CardStackProps) {
  const [index, setIndex] = useState(0);
  const reduce = usePrefersReducedMotion();
  const topRef = useRef<HTMLLIElement | null>(null);
  const drag = useRef({ active: false, pointerId: -1, startX: 0, dx: 0 });
  const count = items.length;
  if (count === 0) return null;

  const safeIndex = index % count;
  const order = items.map((_, offset) => items[(safeIndex + offset) % count]);
  const top = order[0];
  const visible = order.slice(0, Math.min(3, count));

  const go = (delta: number) => {
    const next = (safeIndex + delta + count) % count;
    setIndex(next);
    onActiveChange?.(items[next]);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLLIElement>) => {
    if (reduce || event.button !== 0) return;
    if ((event.target as HTMLElement).closest('a, button, input, textarea, select')) return;
    drag.current = { active: true, pointerId: event.pointerId, startX: event.clientX, dx: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.style.cursor = 'grabbing';
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLLIElement>) => {
    const state = drag.current;
    if (!state.active || state.pointerId !== event.pointerId) return;
    state.dx = event.clientX - state.startX;
    const el = topRef.current;
    if (!el) return;
    el.style.transitionDuration = '0ms';
    el.style.transform = `translate3d(${state.dx}px, ${Math.abs(state.dx) * 0.04}px, 0) rotate(${state.dx * 0.035}deg)`;
  };

  const finishDrag = (event: ReactPointerEvent<HTMLLIElement>, cancelled = false) => {
    const state = drag.current;
    if (!state.active || state.pointerId !== event.pointerId) return;
    state.active = false;
    const el = topRef.current;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (el) {
      el.style.transitionDuration = '';
      el.style.cursor = '';
      el.style.transform = '';
    }
    if (!cancelled && Math.abs(state.dx) > SWIPE_THRESHOLD) go(state.dx < 0 ? 1 : -1);
  };

  const cardTransition = reduce ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out';

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cn('flex w-full flex-col items-start gap-5', className)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          go(-1);
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          go(1);
        }
      }}
    >
      <ul className="relative m-0 h-[22rem] w-full max-w-md list-none p-0" style={{ perspective: '1200px' }}>
        {visible.map((item, depth) => {
          const isTop = depth === 0;
          return (
            <li
              key={item.id}
              ref={isTop ? topRef : undefined}
              aria-hidden={isTop ? undefined : true}
              className={cn(
                'absolute inset-0 flex select-none flex-col justify-between overflow-hidden rounded-[var(--radius-card,22px)] border p-6',
                !isTop && 'pointer-events-none',
              )}
              style={{
                zIndex: 10 - depth,
                transform: `translate3d(0, ${depth * 14}px, 0) scale(${1 - depth * 0.045})`,
                opacity: depth === 2 ? 0.65 : 1,
                transition: cardTransition,
                background: 'var(--surface, oklch(0.985 0.006 85))',
                color: 'var(--ink, oklch(0.18 0.012 70))',
                borderColor: 'color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 12%, transparent)',
                boxShadow: isTop ? '0 24px 60px -30px rgba(0, 0, 0, 0.45)' : 'none',
                touchAction: isTop ? 'pan-y' : undefined,
                cursor: isTop && !reduce ? 'grab' : undefined,
              }}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? (event) => finishDrag(event) : undefined}
              onPointerCancel={isTop ? (event) => finishDrag(event, true) : undefined}
            >
              <div>
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] opacity-60">
                  <span>{item.eyebrow ?? 'Note'}</span>
                  <span>{String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-5 text-balance text-2xl font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed opacity-75">{item.body}</p>
              </div>
              <p className="text-xs opacity-50">{reduce ? 'Use the buttons below' : 'Drag the card, or press ← →'}</p>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous card"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,oklch(0.62_0.21_32))]"
          style={btnStyle}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next card"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,oklch(0.62_0.21_32))]"
          style={btnStyle}
        >
          <span aria-hidden="true">→</span>
        </button>
        <p className="ml-2 font-mono text-xs tabular-nums opacity-60" aria-hidden="true">
          {safeIndex + 1} / {count}
        </p>
      </div>
      <p className="sr-only" aria-live="polite">{`Card ${safeIndex + 1} of ${count}: ${top.title}`}</p>
    </section>
  );
}
```

**Usage**
```tsx
<CardStack
  label="How it works"
  items={[
    { id: 'brief', eyebrow: '01 — Brief', title: 'One clear idea', body: 'Name the signature behaviour before writing a line.' },
    { id: 'build', eyebrow: '02 — Build', title: 'Semantic first', body: 'Structure, states and focus come before light and motion.' },
    { id: 'ship', eyebrow: '03 — Ship', title: 'Fallbacks included', body: 'Reduced motion, touch and no-WebGL receive a designed state.' },
  ]}
/>
```
**Props:** `items*` (`{id, eyebrow?, title, body}`), `label`, `className`, `onActiveChange`.
**A11y/motion/perf:** real Prev/Next buttons + ArrowLeft/Right on the section; pointer drag is an enhancement, ignored for reduced motion; horizontal drag on touch (`touch-action: pan-y` preserves vertical scroll); non-top cards `aria-hidden` + non-interactive; live region announces the new card; direct DOM transforms while dragging (no per-frame React state), CSS transition on snap; keep copy short to fit `h-[22rem]`.
**Agnostic spec:** ordered list of ≤3 visible cards absolutely stacked (depth scale .955/level, translateY 14px, opacity .65 at depth 2); top card pointer capture: drag dx → `translate3d(dx, |dx|*.04, 0) rotate(dx*.035deg)`; release |dx|>90 → prev/next (left=next, right=prev); buttons and ←/→ keys always available; reduced motion = instant swap, no drag styling; live region "Card n of N: title".

---

## 8. SlidingTabs — measured pill indicator + APG keyboard

**Signature:** the active pill is measured from the real tab button (`offsetLeft/offsetWidth`, ResizeObserver + fonts.ready) and glides on `translateX/width` over 280ms; automatic-activation tabs with roving tabindex, Arrow/Home/End skipping disabled tabs, controlled/uncontrolled value, reduced motion snaps.

```tsx
'use client';

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface SlidingTabsProps {
  tabs: readonly TabItem[];
  ariaLabel: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}

export function SlidingTabs({ tabs, ariaLabel, value, defaultValue, onValueChange, className }: SlidingTabsProps) {
  const baseId = useId();
  const reduce = usePrefersReducedMotion();
  const firstEnabled = tabs.find((t) => !t.disabled)?.id ?? '';
  const [internal, setInternal] = useState(defaultValue ?? firstEnabled);
  const active = value ?? internal;
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.id === active));

  const listRef = useRef<HTMLDivElement | null>(null);
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const button = buttonsRef.current[activeIndex];
      if (!button) return;
      const next = { left: button.offsetLeft, width: button.offsetWidth };
      setIndicator((prev) => (prev && prev.left === next.left && prev.width === next.width ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    const button = buttonsRef.current[activeIndex];
    if (button) ro.observe(button);
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener('resize', measure);
    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeIndex, tabs]);

  const select = (id: string) => {
    if (id === active) return;
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  };

  const moveTo = (start: number) => {
    const n = tabs.length;
    for (let step = 0; step < n; step++) {
      const idx = (((start + step) % n) + n) % n;
      const tab = tabs[idx];
      if (!tab || tab.disabled) continue;
      buttonsRef.current[idx]?.focus();
      select(tab.id);
      return;
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveTo(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveTo(activeIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      moveTo(tabs.length - 1);
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        className="relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full border p-1"
        style={{
          borderColor: 'color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 14%, transparent)',
          background: 'var(--surface, oklch(0.985 0.006 85))',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full"
          style={{
            width: indicator?.width ?? 0,
            opacity: indicator ? 1 : 0,
            transform: `translateX(${indicator?.left ?? 0}px)`,
            transition: reduce
              ? 'none'
              : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms linear',
            background: 'var(--accent, oklch(0.62 0.21 32))',
          }}
        />
        {tabs.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                buttonsRef.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              disabled={tab.disabled}
              onClick={() => select(tab.id)}
              className="relative z-10 shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,oklch(0.62_0.21_32))] disabled:opacity-40"
              style={{
                color: selected
                  ? 'var(--accent-ink, white)'
                  : 'color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 70%, transparent)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => {
        if (tab.id !== active) return null;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={`${baseId}-panel-${tab.id}`}
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            tabIndex={0}
            className="mt-5 rounded-[var(--radius-card,18px)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,oklch(0.62_0.21_32))]"
          >
            {tab.content}
          </div>
        );
      })}
    </div>
  );
}
```

**Usage**
```tsx
<SlidingTabs
  ariaLabel="Billing period"
  defaultValue="monthly"
  tabs={[
    { id: 'monthly', label: 'Monthly', content: <PlanGrid period="month" /> },
    { id: 'yearly', label: 'Yearly — save 20%', content: <PlanGrid period="year" /> },
  ]}
/>
```
**Props:** `tabs*` (`{id, label, content, disabled?}`), `ariaLabel*`, `value?`, `defaultValue?`, `onValueChange?`, `className`.
**A11y/motion/perf:** APG tabs with automatic activation, roving tabindex, `aria-selected`/`aria-controls`/`aria-labelledby`, arrow/Home/End skip disabled; panels are labelled and focusable; indicator is `aria-hidden`; measured indicator updates only on change/resize (not per frame), CSS transition; reduced motion `transition:none`; overflow-x auto for narrow screens. Note: memoize `tabs` in the parent to avoid unnecessary re-measures.
**Agnostic spec:** tablist/tab/tabpanel roles; state active id; indicator span measured from active tab `offsetLeft/offsetWidth`; style `translateX(left) width` with 280ms expo-out; keyboard ←/→/Home/End moves focus and activates; disabled skipped; reduced motion instant; content panel `tabindex=0` re-labelled by its tab.

---

## 9. ImageDistortionCard — GPU ripple with CSS/image fallback

**Signature:** a lazy, viewport-gated raw WebGL1 quad renders a pointer-driven ripple + subtle idle drift over a cover-fit image, with a chromatic edge on hover; the real `<img>` stays underneath (alt text, fallback, reduced motion, no WebGL, CORS failure). DPR clamped ≤ 1.75, loop paused offscreen/hidden, full GL cleanup.

```tsx
'use client';

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uMouse;
uniform float uTime;
uniform float uHover;
uniform float uStrength;

vec2 coverUv(vec2 uv){
  float ca = uRes.x / max(uRes.y, 1.0);
  float ia = uImg.x / max(uImg.y, 1.0);
  vec2 s = ca > ia ? vec2(ia / ca, 1.0) : vec2(1.0, ca / ia);
  return (uv - 0.5) * s + 0.5;
}

void main(){
  vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec2 m = (vUv - vec2(uMouse.x, 1.0 - uMouse.y)) * aspect;
  float d = length(m);
  float falloff = smoothstep(0.62, 0.0, d);
  vec2 dir = m / max(d, 0.0001);
  float wobble = 0.5 + 0.5 * sin(d * 46.0 - uTime * 3.4);
  vec2 off = dir * wobble * falloff * uHover * uStrength;
  off += vec2(sin(vUv.y * 13.0 + uTime * 0.7), cos(vUv.x * 11.0 + uTime * 0.55)) * 0.0022 * (0.3 + uHover);
  vec2 base = vUv + off;
  vec3 col = texture2D(uTex, clamp(coverUv(base), 0.002, 0.998)).rgb;
  col.r = texture2D(uTex, clamp(coverUv(vUv + off * 1.18), 0.002, 0.998)).r;
  gl_FragColor = vec4(col, 1.0);
}`;

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export interface ImageDistortionCardProps {
  src: string;
  alt: string;
  /** Displacement strength, default 0.03. */
  strength?: number;
  className?: string;
  style?: CSSProperties;
}

export function ImageDistortionCard({ src, alt, strength = 0.03, className, style }: ImageDistortionCardProps) {
  const figureRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    if (!figure || !canvas || reduce) return;

    let disposed = false;
    let started = false;
    let gl: WebGLRenderingContext | null = null;
    let raf = 0;
    let visible = false;
    let program: WebGLProgram | null = null;
    let texture: WebGLTexture | null = null;
    let buffer: WebGLBuffer | null = null;
    let ro: ResizeObserver | null = null;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0, th: 0 };
    const uni: Record<string, WebGLUniformLocation | null> = {};

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const draw = (now: number) => {
      raf = 0;
      if (!gl || !program || !texture || disposed) return;
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      mouse.hover += (mouse.th - mouse.hover) * 0.1;
      gl.useProgram(program);
      gl.uniform2f(uni.uRes, canvas.width, canvas.height);
      gl.uniform2f(uni.uMouse, mouse.x, mouse.y);
      gl.uniform1f(uni.uTime, now / 1000);
      gl.uniform1f(uni.uHover, mouse.hover);
      gl.uniform1f(uni.uStrength, strength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (visible && document.visibilityState === 'visible') raf = requestAnimationFrame(draw);
    };

    const kick = () => {
      if (!raf && visible && gl && program) raf = requestAnimationFrame(draw);
    };

    const init = () => {
      if (started || disposed) return;
      started = true;
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
      if (!gl) return;
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return;
      program = gl.createProgram();
      if (!program) return;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      for (const name of ['uTex', 'uRes', 'uImg', 'uMouse', 'uTime', 'uHover', 'uStrength']) {
        uni[name] = gl.getUniformLocation(program, name);
      }

      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => {
        if (disposed || !gl || !program) return;
        texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.useProgram(program);
        gl.uniform1i(uni.uTex, 0);
        gl.uniform2f(uni.uImg, image.naturalWidth, image.naturalHeight);

        const resize = () => {
          if (!gl) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
          const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
          const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
            gl.viewport(0, 0, w, h);
          }
        };
        resize();
        ro = new ResizeObserver(resize);
        ro.observe(canvas);
        canvas.style.opacity = '1';
        kick();
      };
      image.onerror = () => {
        canvas.style.opacity = '0';
      };
      image.src = src;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = figure.getBoundingClientRect();
      mouse.tx = (event.clientX - rect.left) / rect.width;
      mouse.ty = (event.clientY - rect.top) / rect.height;
      mouse.th = 1;
    };
    const onPointerLeave = () => {
      mouse.th = 0;
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') kick();
      else stop();
    };

    figure.addEventListener('pointermove', onPointerMove, { passive: true });
    figure.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          init();
          kick();
        } else {
          stop();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(figure);

    return () => {
      disposed = true;
      stop();
      io.disconnect();
      ro?.disconnect();
      figure.removeEventListener('pointermove', onPointerMove);
      figure.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      if (gl) {
        if (texture) gl.deleteTexture(texture);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      gl = null;
    };
  }, [src, strength, reduce]);

  return (
    <figure
      ref={figureRef}
      className={className}
      style={{
        position: 'relative',
        overflow: 'clip',
        margin: 0,
        borderRadius: 'var(--radius-card, 22px)',
        background: 'var(--surface, oklch(0.18 0.012 70))',
        ...style,
      }}
    >
      <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500"
      />
    </figure>
  );
}
```

**Usage**
```tsx
<div className="aspect-[4/5] w-full max-w-sm">
  <ImageDistortionCard src="/media/ceramic.jpg" alt="Glazed stoneware bowl on raw linen" className="h-full w-full" />
</div>
```
**Props:** `src*`, `alt*`, `strength=0.03`, `className` (give the figure a size/aspect), `style`.
**A11y/motion/perf:** real `<img>` with `alt` is always present; canvas is `aria-hidden`/`pointer-events-none` and only fades in after the texture uploads; reduced motion skips all GL and shows the plain image; init only near viewport (IO `rootMargin: 200px`), pauses offscreen and on hidden tab; DPR ≤ 1.75; uniforms updated per frame without React state; shader compile/link/CORS/load errors degrade silently to the image; full cleanup (IO, RO, listeners, rAF, texture/buffer/program, lose context). Note: cross-origin images must send CORS headers; otherwise the texture upload throws and the fallback image remains.
**Agnostic spec:** figure with `<img>` fallback + canvas overlay; on near-viewport, WebGL1 program: full-screen triangle strip, UV cover-fit relative to canvas/image aspect; fragment displacement = dir·wobble(distance, time)·falloff·hover·strength + small idle sine; lerp hover/mouse 0.10–0.12; single rAF only while visible + tab visible; cleanup all GL objects; reduced motion/no-WebGL/errors → plain image.

---

## 10. DockNav — magnifying accessible navigation

**Signature:** a real `<nav>` with a list of labelled links whose icons magnify with a gaussian falloff around the pointer (only on fine pointers, never reduced motion); keyboard focus and touch scroll the same links unchanged; labels stay visible under icons so it is never icon-only.

```tsx
'use client';

import { useEffect, useRef, type ReactNode } from 'react';

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export interface DockNavItem {
  id: string;
  href: string;
  label: string;
  icon?: ReactNode;
}

export interface DockNavProps {
  items: readonly DockNavItem[];
  activeId?: string;
  ariaLabel?: string;
  className?: string;
  /** Max icon scale at the cursor, default 1.55. */
  maxScale?: number;
  /** Influence radius in px, default 110. */
  radius?: number;
}

export function DockNav({ items, activeId, ariaLabel = 'Primary', className, maxScale = 1.55, radius = 110 }: DockNavProps) {
  const listRef = useRef<HTMLUListElement | null>(null);
  const iconRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const raf = useRef(0);
  const enabled = useRef(false);
  const pointerX = useRef<number | null>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      enabled.current = fine.matches && !calm.matches;
      if (!enabled.current) {
        iconRefs.current.forEach((el) => el?.style.setProperty('--s', '1'));
      }
    };
    sync();
    fine.addEventListener('change', sync);
    calm.addEventListener('change', sync);
    return () => {
      fine.removeEventListener('change', sync);
      calm.removeEventListener('change', sync);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const paint = () => {
    raf.current = 0;
    const x = pointerX.current;
    iconRefs.current.forEach((el) => {
      if (!el) return;
      if (x === null) {
        el.style.setProperty('--s', '1');
        return;
      }
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const d = (x - center) / radius;
      const s = 1 + (maxScale - 1) * Math.exp(-d * d);
      el.style.setProperty('--s', s.toFixed(3));
    });
  };

  const handleMove = (event: React.PointerEvent<HTMLUListElement>) => {
    if (!enabled.current) return;
    pointerX.current = event.clientX;
    if (!raf.current) raf.current = requestAnimationFrame(paint);
  };

  const handleLeave = () => {
    pointerX.current = null;
    if (!raf.current) raf.current = requestAnimationFrame(paint);
  };

  const iconTransition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <nav aria-label={ariaLabel} className={cn('inline-flex max-w-full', className)}>
      <ul
        ref={listRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="flex max-w-full items-end gap-1 overflow-x-auto rounded-[calc(var(--radius-card,22px)_+_6px)] border p-2"
        style={{
          borderColor: 'color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 12%, transparent)',
          background: 'color-mix(in oklch, var(--surface, oklch(0.985 0.006 85)) 82%, transparent)',
          backdropFilter: 'blur(14px)',
        }}
      >
        {items.map((item, index) => {
          const current = item.id === activeId;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={item.href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'group flex min-w-16 flex-col items-center gap-1 rounded-[var(--radius-card,22px)] px-3 py-2 text-[11px] font-medium leading-none no-underline outline-none transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,oklch(0.62_0.21_32))]',
                )}
                style={{
                  color: current ? 'var(--accent-ink, white)' : 'var(--ink, oklch(0.18 0.012 70))',
                  background: current ? 'var(--accent, oklch(0.62 0.21 32))' : 'transparent',
                }}
                onFocus={() => iconRefs.current[index]?.style.setProperty('--s', '1')}
              >
                <span
                  ref={(node) => {
                    iconRefs.current[index] = node;
                  }}
                  aria-hidden="true"
                  className="flex h-9 w-9 origin-bottom items-center justify-center rounded-full text-lg"
                  style={{
                    transform: 'translateY(calc((var(--s, 1) - 1) * -12px)) scale(var(--s, 1))',
                    transition: iconTransition,
                    background: current
                      ? 'color-mix(in oklch, var(--accent-ink, white) 18%, transparent)'
                      : 'color-mix(in oklch, var(--ink, oklch(0.18 0.012 70)) 7%, transparent)',
                  }}
                >
                  {item.icon ?? <span className="text-xs font-mono">{item.label.slice(0, 1)}</span>}
                </span>
                <span>{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

**Usage**
```tsx
<DockNav
  ariaLabel="Studio sections"
  activeId="work"
  items={[
    { id: 'work', href: '/work', label: 'Work', icon: <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4 5h16v4H4zM4 11h10v8H4zM16 11h4v8h-4z" /></svg> },
    { id: 'about', href: '/about', label: 'About', icon: 'A' },
    { id: 'contact', href: '/contact', label: 'Contact', icon: '@' },
  ]}
/>
```
**Props:** `items*` (`{id, href, label, icon?}`), `activeId`, `ariaLabel='Primary'`, `className`, `maxScale=1.55`, `radius=110`.
**A11y/motion/perf:** real `<nav>` + `<ul>` + `<a>` links with visible text labels; `aria-current="page"`; decorative icon wrapper `aria-hidden`; magnification is pointer-only and disabled on touch/coarse and reduced motion (listener guard + media query subscriptions with cleanup); icons scale via `--s` CSS var set in rAF from pointer X (one rAF per frame for all items), focus resets scale so keyboard use is stable; horizontal scroll on narrow screens; `backdrop-filter` has solid-ish background fallback so labels remain legible. SVG path used in the usage snippet is a generic placeholder icon.
**Agnostic spec:** nav > ul > li > a with icon span + text; state active via aria-current; pointermove on list → rAF → for each icon `s = 1 + (maxScale−1)·e^(−(distance/radius)²)`, write `--s`; icon transform `translateY((s−1)·−12px) scale(s)`, 160ms ease-out; pointerleave resets `--s:1`; enabled only for fine pointers and no reduced motion; horizontal overflow scroll for small widths.

---

### Recipe selection notes

- Recipes 1, 2, 6, 8 are **primitives** you can drop into any page beat; 3, 4, 5, 7, 10 are **interaction surfaces**; 9 is the **WebGL-with-fallback** pattern. If a request needs scroll choreography or multi-scene WebGL, read `05-taxonomy-scroll-and-webgl.md` for the handoff contract.
- All ten honor reduced motion, keyboard access and SSR; the only third-party import is `motion/react` in recipe 1. Everything else compiles with React 19 + Tailwind v4 (or replace utility classes with plain CSS using the same variables).
