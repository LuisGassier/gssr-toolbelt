'use client'

/**
 * Scroll-driven product turntable (GLTF + Draco + Meshopt + KTX2).
 *
 * Asset pipeline (do this before touching React):
 *   1. Author clean GLB, apply modifiers, join static meshes by material, decimate to
 *      the silhouette: hero products usually land at 40k–150k triangles.
 *   2. gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress ktx2
 *      (or Draco for broad compatibility; KTX2 via toktx/basisu; textures 1K, 2K hero max).
 *   3. Copy the Draco decoder to /public/draco/ and the KTX2 Basis transcoder to /public/basis/.
 *      Self-host WASM: no third-party CDN dependency, better privacy/CSP, cacheable.
 *   4. gltfjsx can generate a typed component from the GLB for named meshes/materials;
 *      here <primitive> keeps the recipe asset-agnostic.
 *
 * Cost: medium–high depending on triangle count and material (PBR + env map).
 *  - One env-map bake (frames={1}), one directional light, no shadow map by default.
 *  - KTX2 worker count defaults to 4; pass setWorkerLimit(2) on mobile.
 *  - Mount only near viewport; keep the GLB ≤ 2 MB for hero use (≤ 1 MB ideal).
 *
 * Scroll: GSAP ScrollTrigger scrubs { p } across a 300vh sticky section; yaw rotates
 * from -0.7 rad to ≈ +2.75 rad. Pointer adds a small damped tilt. No setState/scroll.
 */

import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, Environment, Lightformer, useGLTF, useProgress } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { KTX2Loader } from 'three-stdlib'
import * as THREE from 'three'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const MODEL_URL = '/models/vessel.glb'
const DRACO_PATH = '/draco/'
const KTX2_PATH = '/basis/'

// One transcoder instance per module; detectSupport(renderer) is called once the GL is ready.
const ktx2Loader = new KTX2Loader().setTranscoderPath(KTX2_PATH)

type Progress = { current: { p: number } }

function Product({ triggerRef, progress }: { triggerRef: { current: HTMLElement | null }; progress: Progress }) {
  const gl = useThree((s) => s.gl)
  const group = useRef<THREE.Group>(null!)

  // useGLTF(path, useDraco, useMeshOpt, extendLoader)
  const gltf = useGLTF(MODEL_URL, DRACO_PATH, true, (loader) => {
    loader.setKTX2Loader(ktx2Loader.detectSupport(gl))
  })

  // Tune material/texture settings once per loaded asset. Do not mutate every frame.
  useEffect(() => {
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
    gltf.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.frustumCulled = true
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const mat of materials) {
        const std = mat as THREE.MeshStandardMaterial
        if (std.map) {
          std.map.anisotropy = maxAniso
          // KTX2Loader carries colour space in the container, but be explicit if textures were converted.
          std.map.colorSpace = THREE.SRGBColorSpace
        }
        std.envMapIntensity = 1.15
      }
    })
  }, [gltf, gl])

  useGSAP(
    () => {
      const trigger = triggerRef.current
      if (!trigger) return
      const tween = gsap.to(progress.current, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      })
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => {
        cancelAnimationFrame(raf)
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    },
    { dependencies: [triggerRef, progress] },
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const g = group.current
    if (!g) return
    const p = progress.current.p
    // 1.1π of rotation across the pinned section: enough to see front, side and back.
    const yaw = -0.70 + p * Math.PI * 1.1 + state.pointer.x * 0.22
    const pitch = 0.08 - state.pointer.y * 0.12
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, yaw, 3.4, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pitch, 3.4, dt)
    // Gentle lift as the camera tightens; product stays the hero, stage recedes.
    g.position.y = THREE.MathUtils.damp(g.position.y, -0.10 - p * 0.10, 3.0, dt)

    state.camera.position.set(0, 0.25 - p * 0.20, 5.0 - p * 0.55)
    state.camera.lookAt(0, -0.05, 0)
  })

  return (
    <group ref={group} rotation={[0.08, -0.7, 0]}>
      {/* Center normalises unknown export offsets; scale to fit ~2.2 world units. */}
      <Center>
        <group scale={1}>
          <primitive object={gltf.scene} />
        </group>
      </Center>
    </group>
  )
}

function Studio() {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={4.2} color="#ffe2c8" position={[3.5, 4.5, 2.5]} scale={[4, 5, 1]} rotation={[0, -0.5, 0]} />
        <Lightformer intensity={3.0} color="#a8dcda" position={[-4.5, 1.0, 1.5]} scale={[0.7, 6.5, 1]} rotation={[0, Math.PI / 2.5, 0]} />
        <Lightformer intensity={1.6} color="#e06a3b" position={[1.0, -2.2, -3.0]} scale={[4, 1.2, 1]} rotation={[Math.PI / 2.4, 0, 0]} />
        <Lightformer intensity={2.2} color="#ffffff" position={[0, 3.2, 3.5]} scale={[2.2, 0.4, 1]} />
      </Environment>
      <directionalLight position={[3, 5, 4]} intensity={1.4} color="#ffe9d6" />
      <ambientLight intensity={0.16} />
      {/* Stage: dark satin disc gives the product grounding and a soft horizon. */}
      <mesh position={[0, -1.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.2, 72]} />
        <meshStandardMaterial color="#091013" roughness={0.36} metalness={0.62} envMapIntensity={0.8} />
      </mesh>
      <mesh position={[0, -1.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.18, 96]} />
        <meshBasicMaterial color="#d8b98e" transparent opacity={0.35} />
      </mesh>
    </>
  )
}

function LoadBar() {
  const { progress, active } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none absolute inset-x-6 bottom-6 z-20 md:inset-x-10 md:bottom-10">
      <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.28em] text-white/50">
        <span>Loading object</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div className="h-px w-full bg-white/15">
        <div className="h-px bg-[#e06a3b] transition-[width] duration-200" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}

export function ProductTurntable({
  active = true,
  lowPower = false,
}: {
  active?: boolean
  lowPower?: boolean
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const progress = useRef({ p: 0 })

  return (
    <section ref={sectionRef} aria-label="Vessel 01 — interactive product view" className="relative h-[300vh] bg-[#070a0c] text-[#efe9dc]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          <Canvas
            frameloop={active ? 'always' : 'never'}
            dpr={lowPower ? 1 : [1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            camera={{ position: [0, 0.25, 5.0], fov: 32, near: 0.1, far: 40 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <color attach="background" args={['#070a0c']} />
            <fog attach="fog" args={['#070a0c', 7.5, 13]} />
            <Studio />
            <Product triggerRef={sectionRef} progress={progress} />
          </Canvas>
        </div>

        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between p-6 md:p-10">
          <div className="flex items-start justify-between gap-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-white/50">Vessel 01 · Stoneware</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-white/40">Scroll to rotate</p>
          </div>

          <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <h2 className="max-w-xl text-3xl font-medium leading-[1.05] tracking-tight md:text-5xl">
                Thrown by hand.
                <br />
                Lit like architecture.
              </h2>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-1">
              <div className="flex justify-between gap-4 border-b border-white/10 pb-1">
                <dt className="text-white/45">Height</dt>
                <dd>31 cm</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-1">
                <dt className="text-white/45">Glaze</dt>
                <dd>Ash · satin</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-1">
                <dt className="text-white/45">Edition</dt>
                <dd>40 + 4 AP</dd>
              </div>
              <div className="mt-2 flex gap-3">
                <a
                  href="#reserve"
                  className="pointer-events-auto rounded-full border border-white/25 px-4 py-2 text-sm text-white outline-none transition hover:border-white/70 focus-visible:ring-2 focus-visible:ring-[#e06a3b]"
                >
                  Reserve
                </a>
              </div>
            </dl>
          </div>
        </div>

        <LoadBar />
      </div>
    </section>
  )
}

/**
 * Robustness & mobile
 *  - The whole file is loaded with next/dynamic({ ssr:false }) from a Client Component.
 *    KTX2Loader touches browser-ish APIs only when detectSupport runs, after mount.
 *  - Suspense is handled inside R3F Canvas; <LoadBar/> reads global useProgress.
 *  - Give the Canvas a `fallback` and wrap it in an error boundary: a missing GLB or
 *    decoder WASM must never blank the product page. Keep a poster <img> of the product
 *    in the DOM behind the canvas so LCP and no-WebGL users see it immediately.
 *  - lowPower=true: DPR 1; also consider lower-fidelity GLB (or static renders) instead
 *    of KTX2 for low-end phones. KTX2 transcoding uses workers and WASM memory.
 *  - Dispose: R3F disposes mounted scene objects; assets cached by useLoader stay alive
 *    for reuse. For SPA navigation where the product never returns, call useGLTF.clear(MODEL_URL)
 *    and ktx2Loader.dispose() when tearing down the route (scope carefully — cache is global).
 *  - gltfjsx + GLTFJSX --transform can prune/merge the scene before use; see gltfjsx docs.
 */
