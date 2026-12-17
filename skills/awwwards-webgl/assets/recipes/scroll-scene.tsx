'use client'

/**
 * Scroll-driven camera + scene timeline (R3F + GSAP ScrollTrigger).
 *
 * A 400vh section holds a sticky 100vh viewport. Inside the Canvas a GSAP tween
 * scrubs a plain object { p: 0..1 } against ScrollTrigger; useFrame reads it and
 * drives the camera, 3D title and media planes. No React state changes on scroll.
 *
 * Requirements: gsap >= 3.13 (free, incl. ScrollTrigger), @gsap/react >= 2.
 * Reduced motion / low-power / WebGL failure: render the DOM poster layout
 * instead of this component (see canvas-host.tsx) — never leave an empty hero.
 *
 * Cost: medium (5 draw calls, SDF text, no post-processing).
 */

import { useEffect, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Text, useTexture } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import * as THREE from 'three'

gsap.registerPlugin(useGSAP, ScrollTrigger)

type Timeline = { current: { p: number } }

const clamp01 = (v: number) => THREE.MathUtils.clamp(v, 0, 1)
const ease = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}
const local = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

function ScrollDriver({ triggerRef, timeline }: { triggerRef: RefObject<HTMLElement | null>; timeline: Timeline }) {
  useGSAP(
    () => {
      const trigger = triggerRef.current
      if (!trigger) return
      const tween = gsap.to(timeline.current, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8, // seconds of catch-up: smooths jittery wheels without feeling laggy
          invalidateOnRefresh: true, // recompute start/end after resize / font load
        },
      })
      // Web fonts and lazy images change section height; one refresh after paint settles layout.
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => {
        cancelAnimationFrame(raf)
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    },
    { dependencies: [triggerRef, timeline] },
  )
  return null
}

function CameraRig({ timeline }: { timeline: Timeline }) {
  const camera = useThree((s) => s.camera)
  useFrame(() => {
    const p = timeline.current.p
    // GSAP's scrub already smooths p, so direct assignment stays frame-rate independent.
    camera.position.set(Math.sin(p * Math.PI) * 0.65, 0.55 - p * 0.95, 7.4 - p * 4.2)
    camera.lookAt(0, 0.15 - p * 0.45, -p * 1.5)
  })
  return null
}

type PlaneSpec = {
  url: string
  position: [number, number, number]
  rotation: [number, number, number]
  drift: [number, number, number]
  range: [number, number]
}

function MediaPlane({ spec, timeline }: { spec: PlaneSpec; timeline: Timeline }) {
  const texture = useTexture(spec.url)
  const group = useRef<THREE.Group>(null!)

  // Annotate colour textures explicitly. Vanilla three + R3F v9 built-in materials expect this.
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
  }, [texture])

  useFrame(() => {
    const p = timeline.current.p
    const k = ease(local(p, spec.range[0], spec.range[1]))
    const g = group.current
    if (!g) return
    g.position.set(
      spec.position[0] + spec.drift[0] * k,
      spec.position[1] + spec.drift[1] * k,
      spec.position[2] + spec.drift[2] * k,
    )
    g.rotation.set(spec.rotation[0] + 0.08 * k, spec.rotation[1] + 0.35 * k, spec.rotation[2] - 0.05 * k)
    g.scale.setScalar(0.92 + 0.08 * k)
  })

  return (
    <group ref={group} position={spec.position} rotation={spec.rotation}>
      <mesh>
        <planeGeometry args={[1.28, 1.64, 16, 16]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.012]}>
        <planeGeometry args={[1.36, 1.72]} />
        <meshBasicMaterial color="#1c2629" />
      </mesh>
    </group>
  )
}

function TitleBlock({ timeline }: { timeline: Timeline }) {
  const group = useRef<THREE.Group>(null!)
  useFrame(() => {
    const p = timeline.current.p
    const g = group.current
    if (!g) return
    g.position.set(-3.15 + p * 0.35, 1.3 - p * 0.75, 0.2 - p * 0.55)
    g.rotation.y = -0.18 + p * 0.55
    g.rotation.x = 0.04 - p * 0.12
    g.scale.setScalar(1 - p * 0.16)
  })

  return (
    <group ref={group} position={[-3.15, 1.3, 0.2]}>
      <Text
        font="/fonts/Display-SemiBold.woff"
        fontSize={0.74}
        letterSpacing={-0.045}
        lineHeight={0.92}
        anchorX="left"
        anchorY="top"
        maxWidth={6.2}
        color="#f2ede2"
        characters="FORMFOLWSEING"
      >
        {'FORM\nFOLLOWS\nFEELING'}
      </Text>
    </group>
  )
}

const PLANES: PlaneSpec[] = [
  { url: '/work/study-01.avif', position: [1.95, 1.0, -1.1], rotation: [-0.04, -0.28, 0.05], drift: [0.55, 0.35, 0.9], range: [0.0, 0.7] },
  { url: '/work/study-02.avif', position: [2.65, -1.35, -2.2], rotation: [0.06, -0.38, -0.04], drift: [-0.25, 0.65, 1.3], range: [0.15, 0.9] },
  { url: '/work/study-03.avif', position: [-2.25, -1.75, -1.6], rotation: [0.05, 0.3, -0.06], drift: [0.75, 0.35, 1.5], range: [0.3, 1.0] },
]

function Scene({ timeline }: { timeline: Timeline }) {
  return (
    <>
      <color attach="background" args={['#080a0b']} />
      <fog attach="fog" args={['#080a0b', 8.5, 15]} />
      <CameraRig timeline={timeline} />
      <TitleBlock timeline={timeline} />
      {PLANES.map((spec) => (
        <MediaPlane key={spec.url} spec={spec} timeline={timeline} />
      ))}
    </>
  )
}

export function ScrollScene() {
  const sectionRef = useRef<HTMLElement>(null)
  const timeline = useRef({ p: 0 })

  return (
    <section ref={sectionRef} aria-label="Form follows feeling" className="relative h-[400vh] bg-[#080a0b] text-[#f2ede2]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            camera={{ position: [0, 0.55, 7.4], fov: 38, near: 0.1, far: 40 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <ScrollDriver triggerRef={sectionRef} timeline={timeline} />
            <Scene timeline={timeline} />
          </Canvas>
        </div>

        {/* Real semantic content. The 3D title is decorative and duplicated here for AT/SEO. */}
        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between p-6 md:p-10">
          <div className="flex items-start justify-between gap-6">
            <p className="max-w-[15rem] text-[11px] uppercase leading-relaxed tracking-[0.26em] text-white/55">
              Independent design studio · Motion systems for culture &amp; technology
            </p>
            <p className="text-[11px] uppercase tracking-[0.26em] text-white/40">2026 — Vol. 04</p>
          </div>
          <h1 className="sr-only">Form follows feeling — a scroll-driven study in light, type and motion.</h1>
          <div className="flex items-end justify-between gap-8">
            <p className="max-w-xs text-sm leading-relaxed text-white/60">
              Scroll to move the camera through the index. Each study is a frame in the same continuous space.
            </p>
            <p className="text-[11px] uppercase tracking-[0.26em] text-white/45">Scroll ↓</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Lifecycle notes
 *  - useGSAP wraps the timeline in gsap.context() and reverts tweens + ScrollTriggers on
 *    unmount, so client-side navigation never leaves orphaned triggers.
 *  - If you need DOM ScrollTriggers elsewhere, call ScrollTrigger.refresh() after fonts
 *    and images have loaded; avoid calling it inside scroll callbacks.
 *  - Drei alternative: <ScrollControls pages={4} damping={0.2}> + useScroll() gives
 *    offset/delta/range/curve inside the Canvas; use <Scroll html> for synced DOM. That
 *    option owns the scroll container, so it fits a full-page experience better than a
 *    single embedded section.
 */
