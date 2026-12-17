'use client'

/**
 * WebGL + DOM sync with Drei <View>: one Canvas, many inline 3D windows.
 *
 * Each <View> is an unstyled DOM element that tracks a region of the page and
 * tells <View.Port /> (inside the Canvas) where to scissor a viewport. Cards,
 * headings and buttons remain 100% real DOM; only the media window is WebGL.
 * Scrolling, resizing and responsive grids stay in sync automatically because the
 * DOM element is the source of truth.
 *
 * Cost: medium. One renderer/context, N viewports rendered sequentially per frame
 * (each with its own scissor/viewport + camera). Keep N ≤ 6–8 per page; prefer
 * built-in materials or share one geometry/material across views. If views never
 * scroll or resize while visible, set frames={1} to stop per-frame getBoundingClientRect.
 *
 * Alternative for full-page 3D: Drei <ScrollControls> + <Scroll html> with a single
 * Canvas-owned scroll container (see 05-scroll-and-3d-scenes.md). View is better when 3D is
 * sprinkled into an existing editorial layout.
 */

import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerspectiveCamera, View } from '@react-three/drei'
import * as THREE from 'three'

type Variant = 'knot' | 'rings' | 'shard'

function Artifact({ variant }: { variant: Variant }) {
  const group = useRef<THREE.Group>(null!)

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(delta, 1 / 30)
    g.rotation.y += dt * 0.45
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, state.pointer.y * 0.25 + 0.25, 3, dt)
    g.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.06
  })

  return (
    <group ref={group} rotation={[0.25, 0, 0]}>
      {variant === 'knot' && (
        <mesh>
          <torusKnotGeometry args={[0.72, 0.21, 160, 28, 2, 3]} />
          <meshStandardMaterial color="#c9cfd0" metalness={1} roughness={0.2} />
        </mesh>
      )}
      {variant === 'rings' && (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.86, 0.13, 24, 96]} />
            <meshStandardMaterial color="#d7d0c0" metalness={0.95} roughness={0.22} />
          </mesh>
          <mesh rotation={[0.4, 0.7, 0]}>
            <torusGeometry args={[0.62, 0.055, 20, 96]} />
            <meshStandardMaterial color="#e06a3b" metalness={0.65} roughness={0.28} />
          </mesh>
        </>
      )}
      {variant === 'shard' && (
        <mesh>
          <icosahedronGeometry args={[0.95, 0]} />
          <meshStandardMaterial color="#1e5d63" metalness={0.55} roughness={0.24} flatShading />
        </mesh>
      )}
    </group>
  )
}

/** Every View owns an isolated scene + camera. Lights are cheap; no env maps duplicated. */
function ViewScene({ variant }: { variant: Variant }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 3.9]} fov={32} near={0.1} far={20} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={3.2} color="#ffe0c2" />
      <pointLight position={[-3, -1.5, 2.5]} intensity={14} color="#57bdb7" distance={9} />
      <Artifact variant={variant} />
    </>
  )
}

const WORKS: { n: string; title: string; tag: string; variant: Variant; wide?: boolean }[] = [
  { n: '01', title: 'Soft Machine', tag: 'Identity · 2026', variant: 'knot' },
  { n: '02', title: 'Tidal Index', tag: 'Editorial · 2026', variant: 'rings' },
  { n: '03', title: 'Facet Archive', tag: 'E-commerce · 2025', variant: 'shard', wide: true },
]

export function DomSyncedWork() {
  const root = useRef<HTMLElement>(null)

  return (
    <main ref={root} className="relative min-h-screen bg-[#080a0b] px-5 py-16 text-[#efe9dc] md:px-10">
      <header className="mx-auto mb-12 flex max-w-6xl items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.28em] text-white/45">Selected objects</p>
          <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Three studies in weight.</h1>
        </div>
        <p className="hidden max-w-xs text-sm leading-relaxed text-white/55 md:block">
          One WebGL context, three inline views. Scroll the page — each window is cut from the same renderer.
        </p>
      </header>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-5 md:grid-cols-2">
        {WORKS.map((work) => (
          <article
            key={work.n}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0c1114] p-4 ${work.wide ? 'md:col-span-2' : ''}`}
          >
            {/* The tracking div: 3D is scissored exactly to this box and follows it on scroll. */}
            <div className={`relative w-full overflow-hidden rounded-xl bg-[#070a0c] ${work.wide ? 'h-[52vh] min-h-[320px]' : 'h-[42vh] min-h-[300px]'}`}>
              <View className="absolute inset-0">
                <ViewScene variant={work.variant} />
              </View>
              <span className="pointer-events-none absolute left-4 top-4 z-20 font-mono text-[11px] uppercase tracking-[0.25em] text-white/50">
                N° {work.n}
              </span>
            </div>

            <div className="flex items-end justify-between gap-4 px-2 pb-1 pt-5">
              <div>
                <h2 className="text-xl font-medium tracking-tight md:text-2xl">{work.title}</h2>
                <p className="mt-1 text-sm text-white/50">{work.tag}</p>
              </div>
              <a
                href={`#work-${work.n}`}
                className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/85 outline-none transition hover:border-white/60 hover:text-white focus-visible:ring-2 focus-visible:ring-[#e06a3b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1114]"
              >
                View case
              </a>
            </div>
          </article>
        ))}
      </section>

      {/* Fixed canvas sits above the cards; Views only paint inside their DOM boxes. */}
      <Canvas
        eventSource={root}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 10 }}
        aria-hidden="true"
      >
        <View.Port />
      </Canvas>
    </main>
  )
}

/**
 * Gotchas
 *  - The <Canvas> must be positioned fixed/absolute over the page; each <View> defines
 *    where it shows. z-index the Canvas above card backgrounds so the 3D is visible,
 *    and keep interactive DOM controls outside the View boxes (or manage pointer events).
 *  - Do not give Views a CSS background; the canvas is transparent and shows through.
 *  - With eventSource={root}, R3F listens on the page root, so DOM controls keep working.
 *  - View's default `frames` re-measures DOM rects as needed; frames={1} is only for
 *    regions that never move or resize while mounted.
 *  - Reduced motion: render one static frame (remove rotation) or swap each View for a
 *    pre-rendered poster <img>; cards remain usable in both cases.
 */
