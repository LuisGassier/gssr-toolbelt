'use client'

/**
 * 18 — Production hero host for Next.js App Router (React 19 + R3F v9).
 *
 * Responsibilities (in order of user impact):
 *  1. LCP: real poster <img> + real DOM headline paint immediately. Canvas is an
 *     aria-hidden, pointer-events:none enhancement that fades in only after its first frame.
 *  2. Code split: next/dynamic(() => import(...), { ssr:false }) keeps three/R3F out of
 *     the initial route bundle. Note: ssr:false is legal only inside a Client Component.
 *  3. Lazy mount: IntersectionObserver mounts the Canvas ~240px before the hero enters
 *     the viewport; frameloop flips to 'never' offscreen and on hidden tabs.
 *  4. Capability heuristics: prefers-reduced-motion and Save-Data/2G show the static
 *     poster; low-end hints pass lowPower (DPR 1, fewer particles, cheaper materials)
 *     to the scene. Reduced-motion/data users can explicitly opt in.
 *  5. Failure: React error boundary + webglcontextlost both fall back to the poster.
 *     The page never depends on WebGL to communicate its message.
 *
 * Place hero-aurora.tsx next to this file (or adjust the import path).
 * This file is a Client Component: import it normally from your Server Component page.
 */

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import dynamic from 'next/dynamic'

// The heavy three/R3F chunk is requested only when this component renders it.
const HeroAurora = dynamic(() => import('./hero-aurora').then((m) => m.HeroAurora), {
  ssr: false,
  loading: () => null,
})

/* ----------------------------- environment hooks ----------------------------- */

const noopSubscribe = () => () => {}

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    },
    [query],
  )
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query])
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

type NetworkInformationLike = { saveData?: boolean; effectiveType?: string }
type NavigatorWithHints = Navigator & { deviceMemory?: number; connection?: NetworkInformationLike }

const getSaveDataHint = () => {
  const nav = navigator as NavigatorWithHints
  const conn = nav.connection
  return Boolean(conn?.saveData) || /(^|-)2g$/.test(conn?.effectiveType ?? '')
}
const getLowPowerHint = () => {
  const nav = navigator as NavigatorWithHints
  // deviceMemory is Chromium-only; undefined on Safari/Firefox → treat as 8 (don't punish).
  const cores = nav.hardwareConcurrency ?? 8
  const memory = nav.deviceMemory ?? 8
  return cores <= 4 || memory <= 4
}

/** Primitives only: useSyncExternalStore compares snapshots with Object.is. */
function useHint(compute: () => boolean) {
  return useSyncExternalStore(noopSubscribe, compute, () => false)
}

/* ------------------------------- error boundary ------------------------------- */

class CanvasBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/* --------------------------------- component --------------------------------- */

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const saveDataHint = useHint(getSaveDataHint)
  const lowPowerHint = useHint(getLowPowerHint)

  const [inView, setInView] = useState(false)
  const [tabVisible, setTabVisible] = useState(true)
  const [optIn, setOptIn] = useState(false) // explicit "Play motion" for reduce/save-data users
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  // Auto motion unless the visitor asked for less motion or data saving.
  const shouldRender = optIn || (!reducedMotion && !saveDataHint)
  const canvasActive = inView && tabVisible && shouldRender && !failed
  const mountCanvas = inView && shouldRender && !failed
  const lowPowerScene = lowPowerHint || saveDataHint || optIn

  // IntersectionObserver: don't even fetch the three chunk until the hero approaches view.
  // For a below-the-fold canvas, change rootMargin to '300px 0px' or trigger manually.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        setInView(entry.isIntersecting)
      },
      { rootMargin: '240px 0px', threshold: 0.01 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Pause the render loop on hidden tabs; resume when visible again.
  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden)
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // If motion preference flips to reduce while the canvas is running, stop rendering.
  useEffect(() => {
    if (reducedMotion) setOptIn(false)
  }, [reducedMotion])

  const handleReady = useCallback(() => setReady(true), [])
  const handleLost = useCallback(() => {
    setReady(false)
    setFailed(true)
  }, [])
  const handleError = useCallback(() => {
    setReady(false)
    setFailed(true)
  }, [])

  const motionOff = reducedMotion || saveDataHint
  const statusText = failed
    ? 'Static view · WebGL unavailable'
    : motionOff && !optIn
      ? saveDataHint
        ? 'Static view · Data Saver'
        : 'Static view · Reduced motion'
      : lowPowerScene
        ? 'Low-power motion mode'
        : 'Motion on'

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative isolate min-h-[100svh] w-full overflow-hidden bg-[#070B0D] text-[#F4EFE6]"
    >
      {/* LCP + permanent fallback. Decorative: the h1 and copy carry the meaning. */}
      <img
        src="/hero-poster.avif"
        alt=""
        aria-hidden="true"
        width={1600}
        height={900}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* Contrast scrims make DOM type legible over any frame of the shader (WCAG AA target). */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#070B0D]/55 via-[#070B0D]/15 to-[#070B0D] md:bg-gradient-to-r md:from-[#070B0D]/90 md:via-[#070B0D]/35 md:to-[#070B0D]/10"
      />

      {/* WebGL layer: decorative, never intercepts clicks, fades in after the first frame. */}
      {mountCanvas && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-700 ease-out ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <CanvasBoundary onError={handleError}>
            <HeroAurora active={canvasActive} lowPower={lowPowerScene} onReady={handleReady} onContextLost={handleLost} />
          </CanvasBoundary>
        </div>
      )}

      {/* Real DOM content: headings, links, focus states, SEO. */}
      <div className="relative z-20 mx-auto flex min-h-[100svh] max-w-[1500px] flex-col justify-between px-6 py-6 md:px-10 md:py-8">
        <header className="flex items-center justify-between gap-6">
          <a href="/" className="text-sm font-semibold uppercase tracking-[0.3em] outline-none focus-visible:ring-2 focus-visible:ring-[#F4EFE6]">
            Atelier North
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-8 text-sm text-white/70 md:flex">
            <a className="transition hover:text-white focus-visible:text-white" href="#work">Work</a>
            <a className="transition hover:text-white focus-visible:text-white" href="#studio">Studio</a>
            <a className="transition hover:text-white focus-visible:text-white" href="#contact">Contact</a>
          </nav>
          <a
            href="#contact"
            className="rounded-full border border-white/25 px-4 py-2 text-sm outline-none transition hover:border-white/70 focus-visible:ring-2 focus-visible:ring-[#F4EFE6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B0D]"
          >
            Start a project
          </a>
        </header>

        <div className="max-w-2xl py-20">
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.32em] text-white/60">Independent design studio · Lisbon / Remote</p>
          <h1 id="hero-title" className="text-[clamp(2.9rem,8vw,7.2rem)] font-medium leading-[0.92] tracking-[-0.045em]">
            Light, held
            <br />
            in <span className="text-[#F4D3A2]">motion.</span>
          </h1>
          <p className="mt-7 max-w-md text-base leading-relaxed text-white/72 md:text-lg">
            We build identity systems and digital experiences for brands that would rather be felt than scrolled past.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#work"
              className="rounded-full bg-[#F4EFE6] px-6 py-3 text-sm font-medium text-[#070B0D] outline-none transition hover:bg-white focus-visible:ring-2 focus-visible:ring-[#F4EFE6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#070B0D]"
            >
              View selected work
            </a>
            <a
              href="#studio"
              className="rounded-full border border-white/25 px-6 py-3 text-sm outline-none transition hover:border-white/70 focus-visible:ring-2 focus-visible:ring-[#F4EFE6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#070B0D]"
            >
              The studio
            </a>
          </div>
        </div>

        <footer className="flex flex-wrap items-end justify-between gap-4 text-[11px] uppercase tracking-[0.26em] text-white/50">
          <span>{statusText}</span>
          <div className="flex items-center gap-5">
            {failed && (
              <button
                type="button"
                onClick={() => {
                  setFailed(false)
                  setReady(false)
                }}
                className="pointer-events-auto rounded-full border border-white/25 px-4 py-2 tracking-[0.18em] outline-none hover:border-white/70 focus-visible:ring-2 focus-visible:ring-[#F4EFE6]"
              >
                Retry motion
              </button>
            )}
            {!failed && motionOff && !optIn && (
              <button
                type="button"
                onClick={() => setOptIn(true)}
                className="pointer-events-auto rounded-full border border-white/25 px-4 py-2 tracking-[0.18em] outline-none hover:border-white/70 focus-visible:ring-2 focus-visible:ring-[#F4EFE6]"
              >
                {saveDataHint ? 'Load motion' : 'Play motion'}
              </button>
            )}
            <span aria-hidden="true">Scroll ↓</span>
          </div>
        </footer>
      </div>
    </section>
  )
}

/**
 * Why this shape (debug checklist)
 *  - View source: three/R3F must NOT be in the initial JS chunks; only the dynamic chunk.
 *  - Lighthouse: LCP element should be the poster/text, not blocked by JS; CLS 0 (fixed sizes).
 *  - Slow 4G / low-end mobile: poster visible immediately; "Static view" status; optionally
 *    opt-in. CPU 4× throttle should still keep scroll responsive — the shader is paused offscreen.
 *  - prefers-reduced-motion: reduce → no Canvas mounted, poster + "Play motion" button.
 *  - Disable WebGL (chrome://flags or browser setting) or force a shader error → error boundary
 *    or context-loss handler keeps the poster and copy.
 *  - Keyboard: tab through brand, nav, CTAs, footer button — visible focus rings.
 *  - Screen reader: h1 announced once; canvas wrapper is aria-hidden; poster alt="".
 *  - Tab switch → frameloop 'never'; coming back does not cause a time jump (delta is clamped
 *    in the shader scene and our recipes).
 */
