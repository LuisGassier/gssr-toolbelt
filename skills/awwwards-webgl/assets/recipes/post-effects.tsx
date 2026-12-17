'use client'

/**
 * Post-processing stack with restraint: Bloom, DepthOfField, ChromaticAberration,
 *      ToneMapping (AgX), Noise, Vignette — plus DPR governance via PerformanceMonitor.
 *
 * Facts that matter (react-postprocessing 3.2.2 / postprocessing 6.39.6):
 *  - EffectComposer renders scene → HDR HalfFloat buffers → merged EffectPass(es).
 *    Consecutive compatible effects (e.g. Bloom + DoF + CA) are merged into fewer
 *    fullscreen passes by postprocessing's EffectPass; keep effects adjacent to help.
 *  - EffectComposer defaults: multisampling=4, frameBufferType=HalfFloatType,
 *    renderPriority=1. Because MSAA happens in the composer's render targets, set
 *    WebGLRenderer antialias:false. If you set multisampling=0, add <SMAA /> or accept jaggies.
 *  - enableNormalPass stays false unless SSAO/SSR needs normals (extra full scene pass).
 *  - ToneMapping last (before display-space grain/vignette): the composer forces
 *    renderer.toneMapping to NoToneMapping while mounted and restores it on unmount.
 *
 * Cost: HIGH on mobile, MEDIUM on desktop. Each extra effect is another set of texture
 * reads; DoF is the heaviest here. Default mobile/lowPower: Bloom + ToneMapping + Vignette
 * only, DPR 1, multisampling 0.
 */

import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer, PerformanceMonitor } from '@react-three/drei'
import {
  Bloom,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'

function Objects() {
  const group = useRef<THREE.Group>(null!)
  // HDR emissive colour in linear working space (>1) so Bloom's threshold is crossed;
  // toneMapped={false} keeps the raw value in the composer's HalfFloat buffer.
  const emberHDR = useMemo(() => new THREE.Color(5.5, 1.5, 0.45), [])
  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    g.rotation.y += Math.min(delta, 1 / 30) * 0.12
  })

  return (
    <Float speed={1.05} rotationIntensity={0.16} floatIntensity={0.2}>
      <group ref={group} position={[0, 0, 0]}>
        {/* Hero metal knot: picks up the strip lights as long, hot speculars. */}
        <mesh position={[0, 0.05, 0]} rotation={[0.5, 0.2, 0.1]}>
          <torusKnotGeometry args={[0.95, 0.27, 220, 36, 2, 3]} />
          <meshPhysicalMaterial
            color="#b9c2c4"
            metalness={1}
            roughness={0.16}
            clearcoat={0.8}
            clearcoatRoughness={0.12}
            envMapIntensity={1.35}
          />
        </mesh>
        {/* Emissive ember core: only this crosses the bloom threshold. */}
        <mesh position={[0, 0.05, 0]}>
          <sphereGeometry args={[0.34, 48, 48]} />
          <meshBasicMaterial color={emberHDR} toneMapped={false} />
        </mesh>
        {/* Background teal plane gives the metal a colour to reflect. */}
        <mesh position={[0, -1.35, -2.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.2, 64]} />
          <meshStandardMaterial color="#0e3438" roughness={0.55} metalness={0.15} />
        </mesh>
      </group>
    </Float>
  )
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer intensity={5} color="#ffe1c2" position={[4, 4, 3]} scale={[4.5, 0.6, 1]} rotation={[0, -0.5, Math.PI / 3]} />
      <Lightformer intensity={3.2} color="#9fd9d6" position={[-4, 1.5, 1]} scale={[0.6, 6, 1]} rotation={[0, Math.PI / 2.4, 0]} />
      <Lightformer intensity={1.4} color="#e06a3b" position={[1.5, -2.5, -2]} scale={[3, 2, 1]} rotation={[Math.PI / 2.5, 0, 0]} />
    </Environment>
  )
}

export function PostFXHero({
  active = true,
  lowPower = false,
}: {
  active?: boolean
  lowPower?: boolean
}) {
  // DPR is governed by PerformanceMonitor: start at 1.25, adapt within [1, 1.5].
  const [dpr, setDpr] = useState(lowPower ? 1 : 1.25)
  const caOffset = useMemo(() => new THREE.Vector2(0.0007, 0.0005), [])

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      gl={{
        antialias: false, // composer's multisampling handles geometry AA
        alpha: true,
        stencil: false,
        powerPreference: 'high-performance',
      }}
      camera={{ position: [0, 0.15, 5.8], fov: 34, near: 0.1, far: 40 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <color attach="background" args={['#070a0c']} />
      <fog attach="fog" args={['#070a0c', 7.5, 15]} />
      <Studio />
      <ambientLight intensity={0.2} />

      <PerformanceMonitor
        ms={240}
        iterations={6}
        factor={0.5}
        flipflops={3}
        onFallback={() => setDpr(1)}
        onChange={({ factor }) => {
          if (lowPower) return
          // factor 0..1 → DPR 1.0..1.5, rounded to 0.05 to avoid constant micro-reconfigures.
          const next = Math.round((1.0 + factor * 0.5) * 20) / 20
          setDpr((prev) => (Math.abs(prev - next) > 0.06 ? next : prev))
        }}
      />

      <Objects />

      <EffectComposer
        multisampling={lowPower ? 0 : 4}
        frameBufferType={THREE.HalfFloatType}
        enableNormalPass={false}
        resolutionScale={1}
      >
        {/* Bloom: only the emissive core and the hottest metal trim should glow. */}
        <Bloom
          mipmapBlur
          intensity={lowPower ? 0.65 : 0.9}
          luminanceThreshold={1.0}
          luminanceSmoothing={0.2}
          radius={0.72}
        />
        {/* DoF: desktop only, half-res CoC/blur, focused on the object plane. */}
        {!lowPower && (
          <DepthOfField target={[0, 0, 0]} bokehScale={2.2} resolutionScale={0.5} />
        )}
        {/* CA: sub-pixel radial fringing at the edges only. 0.0007 ≈ tasteful; 0.004 = toy. */}
        {!lowPower && (
          <ChromaticAberration offset={caOffset} radialModulation modulationOffset={0.55} />
        )}
        {/* ToneMapping: AgX keeps warm highlights creamy instead of clipping orange. */}
        <ToneMapping mode={ToneMappingMode.AGX} />
        {/* Grain + vignette after tone mapping → display-referred, matches CSS grain overlays. */}
        <Noise opacity={0.035} blendFunction={BlendFunction.SOFT_LIGHT} />
        <Vignette offset={0.28} darkness={0.72} />
      </EffectComposer>
    </Canvas>
  )
}

/**
 * Pitfall checklist
 *  - Do not nest two <EffectComposer>s; one composer per Canvas.
 *  - Custom GLSL ShaderMaterials mixed into a composer scene must output LINEAR colour
 *    (decode sRGB textures, skip display conversion; composer's output pass converts).
 *    If the same shader also renders without a composer, include colorspace_fragment —
 *    when rendered into the composer's linear target that chunk becomes a no-op
 *    (linearToOutputTexel is identity for render targets). Verify visually.
 *  - Keep NormalPass disabled. It doubles scene rendering.
 *  - DoF with full resolution + bokehScale > 4 is a mobile GPU killer. Half-res + ≤2.5.
 *  - ChromaticAberration after DoF is fine; do not stack multiple CA effects.
 *  - Add <SMAA /> if you set multisampling={0} and have hard geometry edges.
 */
