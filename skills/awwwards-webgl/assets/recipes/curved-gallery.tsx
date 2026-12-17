'use client'

/**
 * Curved plane gallery / infinite draggable slider.
 *
 * A lane of cards wrapped on a virtual cylinder. Offset is infinite: each card's
 * lane coordinate is wrapped into [-TOTAL/2, TOTAL/2), then placed with
 *   theta = lane / RADIUS
 *   x = RADIUS * sin(theta), z = RADIUS * cos(theta) - RADIUS, rotation.y = theta
 * Each plane is bent in its vertex shader (uBend) so cards read as curved pages.
 *
 * Inputs: pointer drag with inertia, horizontal trackpad deltaX (vertical scroll is
 * never hijacked), ArrowLeft/ArrowRight when the canvas is focused.
 *
 * Cost: low (~7 cards, 2-triangle strip each, 1 texture sample + tiny shader).
 * Accessibility: real links live in the visually-hidden list; canvas is aria-hidden.
 */

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

const COUNT = 7
const CARD_W = 1.45
const CARD_H = 1.85
const SPACING = CARD_W + 0.38
const TOTAL = COUNT * SPACING
const RADIUS = 4.4
const PIXEL_TO_WORLD = 0.011
const WRAP_EDGE = TOTAL * 0.47

const VERT = /* glsl */ `
  uniform float uBend;
  uniform float uFacing;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Bend along X: edges recede, centre stays closest to camera.
    float cx = (uv.x - 0.5) * 2.0;
    p.z -= uBend * cx * cx;
    // Slight breathing scale toward the centre card.
    p.xy *= 0.90 + 0.10 * uFacing;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uEdgeFade;   // 1 at centre lane, 0 at wrap edge
  uniform float uDim;        // 0..1 darken at edges
  varying vec2 vUv;

  void main() {
    vec3 col = texture2D(uMap, vUv).rgb;
    // Subtle screen-space vignette per card to seat edges into the dark stage.
    float edge = smoothstep(0.42, 0.72, abs(vUv.x - 0.5) * 2.0);
    col *= 0.92 - 0.12 * edge;
    col *= mix(1.0, 0.30, uDim);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

const wrapLane = (value: number, total: number) => {
  const half = total / 2
  return ((((value + half) % total) + total) % total) - half
}
const smoothstep = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

type Shared = {
  offset: number
  target: number
  velocity: number
  dragging: boolean
}

function GalleryCard({ url, index, shared }: { url: string; index: number; shared: { current: Shared } }) {
  const group = useRef<THREE.Group>(null!)
  const material = useRef<THREE.ShaderMaterial>(null!)
  const texture = useTexture(url)

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
  }, [texture])

  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uBend: { value: 0.10 },
      uFacing: { value: 1 },
      uEdgeFade: { value: 1 },
      uDim: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useFrame(() => {
    const g = group.current
    const m = material.current
    if (!g || !m) return
    const lane = wrapLane(index * SPACING + shared.current.offset, TOTAL)
    const theta = lane / RADIUS
    g.position.set(RADIUS * Math.sin(theta), 0, RADIUS * Math.cos(theta) - RADIUS)
    g.rotation.y = theta
    // Null/away cards skip drawing entirely.
    const abs = Math.abs(lane)
    g.visible = abs < WRAP_EDGE
    const fade = 1 - smoothstep(TOTAL * 0.34, WRAP_EDGE, abs)
    const facing = Math.max(0, Math.cos(theta))
    m.uniforms.uFacing.value = facing
    m.uniforms.uEdgeFade.value = fade
    m.uniforms.uDim.value = 1 - fade
  })

  return (
    <group ref={group}>
      <mesh>
        <planeGeometry args={[CARD_W, CARD_H, 24, 1]} />
        <shaderMaterial
          ref={material}
          vertexShader={VERT}
          fragmentShader={FRAG}
          uniforms={uniforms}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Thin frame lip: cheapest possible "print" edge, 1 extra draw call per card. */}
      <mesh position={[0, 0, -0.011]}>
        <planeGeometry args={[CARD_W + 0.05, CARD_H + 0.05]} />
        <meshBasicMaterial color="#1b2528" />
      </mesh>
    </group>
  )
}

function GalleryRig({ shared }: { shared: { current: Shared } }) {
  const { gl } = useThree()
  const scratch = useRef({ dragging: false, lastX: 0, lastT: 0, lastMoveT: 0, pointerId: -1 })

  useEffect(() => {
    const canvas = gl.domElement
    const s = () => shared.current
    const local = scratch.current
    const prevTouchAction = canvas.style.touchAction
    canvas.style.touchAction = 'pan-y' // allow vertical page scroll, capture horizontal drags
    canvas.style.cursor = 'grab'

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      local.dragging = true
      local.pointerId = e.pointerId
      local.lastX = e.clientX
      local.lastT = performance.now()
      local.lastMoveT = local.lastT
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
      s().dragging = true
      s().velocity = 0
      canvas.style.cursor = 'grabbing'
    }

    const onMove = (e: PointerEvent) => {
      if (!local.dragging || e.pointerId !== local.pointerId) return
      const now = performance.now()
      const dt = Math.max(1, now - local.lastT) / 1000
      const dx = e.clientX - local.lastX
      const dWorld = dx * PIXEL_TO_WORLD
      s().target += dWorld
      // Clamp so a flick can't spin the gallery 10 cards ahead.
      s().velocity = THREE.MathUtils.clamp(dWorld / dt, -9, 9)
      local.lastX = e.clientX
      local.lastT = now
      local.lastMoveT = now
    }

    const onUp = (e: PointerEvent) => {
      if (!local.dragging || e.pointerId !== local.pointerId) return
      local.dragging = false
      s().dragging = false
      // If the pointer rested before release, don't fling.
      if (performance.now() - local.lastMoveT > 90) s().velocity = 0
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
      canvas.style.cursor = 'grab'
    }

    const onWheel = (e: WheelEvent) => {
      // Trackpad horizontal gesture only. Never preventDefault: page scroll stays native.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) {
        s().target += e.deltaX * 0.006
        s().velocity = 0
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        s().target -= SPACING
        s().velocity = 0
      } else if (e.key === 'ArrowLeft') {
        s().target += SPACING
        s().velocity = 0
      }
    }

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      canvas.style.touchAction = prevTouchAction
      canvas.style.cursor = ''
    }
  }, [gl, shared])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const s = shared.current
    if (!s.dragging) {
      s.target += s.velocity * dt
      s.velocity *= Math.exp(-3.0 * dt) // inertia decay
    }
    s.offset += (s.target - s.offset) * (1 - Math.exp(-8.0 * dt)) // smooth follow
  })

  return null
}

export type CurvedGalleryProps = {
  images: string[]
  items?: { href: string; label: string }[]
  active?: boolean
}

export function CurvedGallery({ images, items, active = true }: CurvedGalleryProps) {
  const urls = images.slice(0, COUNT)
  const shared = useRef<Shared>({ offset: 0, target: 0, velocity: 0, dragging: false })

  return (
    <section aria-label="Selected work" className="relative h-[62vh] min-h-[420px] w-full overflow-hidden bg-[#080b0d]">
      <div aria-hidden="true" className="absolute inset-0">
        <Canvas
          frameloop={active ? 'always' : 'never'}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 0.10, 5.4], fov: 34, near: 0.1, far: 30 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <color attach="background" args={['#080b0d']} />
          <fog attach="fog" args={['#080b0d', 7.5, 11.5]} />
          <GalleryRig shared={shared} />
          {urls.map((url, i) => (
            <GalleryCard key={url + i} url={url} index={i} shared={shared} />
          ))}
        </Canvas>
      </div>

      {/* Real DOM content: keyboard + screen-reader path, SEO-friendly links. */}
      <ul className="sr-only">
        {(items ?? urls.map((_, i) => ({ href: `#work-${i + 1}`, label: `Project ${i + 1}` }))).map((item) => (
          <li key={item.href}>
            <a href={item.href}>{item.label}</a>
          </li>
        ))}
      </ul>

      <p className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.28em] text-white/55">
        Drag · ← →
      </p>
    </section>
  )
}

/**
 * Notes
 *  - Keep COUNT modest (5–9). Each card here is one draw call plus one border draw
 *    call; if you need 30+ cards, render all cards as one instanced quad mesh or as
 *    a single large plane sampled with an atlas texture.
 *  - If cards sit below the fold, mount the Canvas only when intersecting.
 *  - Reduced motion: render a static 3-up CSS grid or set offset to a fixed lane and
 *    skip the pointer/tween behaviour. The sr-only link list already exists.
 *  - Textures: pre-size to ~1024px on the long edge; 2K only for the centre card.
 */
