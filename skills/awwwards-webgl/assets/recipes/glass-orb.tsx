'use client'

/**
 * Glass orb hero: MeshTransmissionMaterial + procedural studio + ember/teal props.
 *
 * MeshTransmissionMaterial renders the scene into an extra buffer each frame, then
 * refracts it with chromatic aberration, roughness blur and optional backside pass.
 * It is the most expensive single object in these recipes. Earn it: one hero orb,
 * one product capsule, or a single CTA object — not six of them.
 *
 * Cost levers (all exposed on the material):
 *   samples 6 → 3, resolution 512 → 256, backside false, temporalDistortion low,
 *   transmissionSampler for a faster shared buffer (can't see other transparent objects).
 *
 * Mobile fallback (lowPower=true): plain MeshPhysicalMaterial with a baked environment
 * and no extra render pass — reads as polished dark glass at ~10% of the cost.
 *
 * Alternative "orb" techniques:
 *   - Raymarched orb: fullscreen ro/int sphere + fake refraction, one pass, no scene buffer.
 *   - Instanced dot globe: 3–8k lat/long dots as Points/InstancedMesh, rotate + reveal.
 *   - Metaballs: raymarch smooth-min SDFs, or MarchingCubes from drei (CPU-heavy).
 */

import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer, MeshTransmissionMaterial } from '@react-three/drei'
import * as THREE from 'three'

function BackdropProps({ lowPower }: { lowPower: boolean }) {
  return (
    <group position={[0, 0, -1.75]}>
      {/* Ember arc: refracts as a warm liquid streak through the orb. */}
      <mesh position={[-1.05, 0.42, 0]} rotation={[0.45, 0.25, 0.35]}>
        <torusGeometry args={[0.95, 0.085, 20, lowPower ? 64 : 128]} />
        <meshBasicMaterial color="#e06a3b" toneMapped={false} />
      </mesh>
      {/* Teal arc: cooler counterweight, placed lower right. */}
      <mesh position={[1.05, -0.38, -0.1]} rotation={[1.15, 0.2, 0.25]}>
        <torusGeometry args={[0.74, 0.07, 20, lowPower ? 64 : 128]} />
        <meshBasicMaterial color="#3ea8a3" toneMapped={false} />
      </mesh>
      {/* Small cream disc peeks behind the top of the sphere. */}
      <mesh position={[0.15, 0.72, -0.55]}>
        <circleGeometry args={[0.34, 64]} />
        <meshBasicMaterial color="#f2d5a4" toneMapped={false} />
      </mesh>
      {/* Fine vertical rule: gives the glass something crisp to bend. */}
      <mesh position={[0.35, -0.15, 0.15]}>
        <planeGeometry args={[0.02, 2.4]} />
        <meshBasicMaterial color="#e9e2d4" toneMapped={false} />
      </mesh>
    </group>
  )
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      {/* large warm softbox upper right */}
      <Lightformer intensity={3.4} color="#ffd9bd" position={[4, 4, 3]} scale={[5, 5, 1]} rotation={[0, -0.6, 0]} />
      {/* narrow vertical strip left, gives long specular highlights */}
      <Lightformer intensity={4.0} color="#bfe6e3" position={[-4.5, 0.5, 1.5]} scale={[0.7, 7, 1]} rotation={[0, Math.PI / 2.4, 0]} />
      {/* cool fill from camera right */}
      <Lightformer intensity={1.2} color="#8db7d9" position={[3.5, -1, 4]} scale={[3, 3, 1]} />
      {/* thin ember kicker behind the orb */}
      <Lightformer intensity={3.0} color="#e06a3b" position={[0, -2.5, -2.5]} scale={[4, 0.6, 1]} rotation={[Math.PI / 2.2, 0, 0]} />
    </Environment>
  )
}

function Orb({ lowPower }: { lowPower: boolean }) {
  const rig = useRef<THREE.Group>(null!)
  const orb = useRef<THREE.Mesh>(null!)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const g = rig.current
    if (!g) return
    // Pointer parallax with frame-rate independent damping.
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, state.pointer.x * 0.42, 3.0, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, state.pointer.y * -0.24, 3.0, dt)
    if (orb.current) {
      orb.current.rotation.y += dt * (lowPower ? 0.08 : 0.12)
    }
  })

  return (
    <group ref={rig}>
      <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.22} floatingRange={[-0.08, 0.08]}>
        <mesh ref={orb} position={[0, 0, 0.25]}>
          <sphereGeometry args={[1.08, lowPower ? 48 : 96, lowPower ? 48 : 96]} />
          {lowPower ? (
            // Mobile: no transmission buffer, no extra render pass. Still reads as dark polished glass.
            <meshPhysicalMaterial
              color="#0d3036"
              roughness={0.07}
              metalness={0.15}
              clearcoat={1}
              clearcoatRoughness={0.06}
              envMapIntensity={1.8}
            />
          ) : (
            <MeshTransmissionMaterial
              samples={6}
              resolution={512}
              transmission={1}
              thickness={1.15}
              roughness={0.06}
              ior={1.46}
              chromaticAberration={0.045}
              anisotropicBlur={0.08}
              distortion={0.22}
              distortionScale={0.35}
              temporalDistortion={0.04}
              envMapIntensity={1.15}
              backside={false}
            />
          )}
        </mesh>
      </Float>
    </group>
  )
}

export function GlassOrbHero({
  active = true,
  lowPower = false,
}: {
  active?: boolean
  lowPower?: boolean
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lowPower ? 1 : [1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 5.2], fov: 36, near: 0.1, far: 40 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <color attach="background" args={['#070a0c']} />
      <fog attach="fog" args={['#070a0c', 8, 16]} />
      <Studio />
      <ambientLight intensity={0.2} />
      <BackdropProps lowPower={lowPower} />
      <Orb lowPower={lowPower} />
    </Canvas>
  )
}

/**
 * Hero composition (DOM overlay):
 *   left/top:  nav + eyebrow ("Objects of quiet obsession")
 *   centre:    orb (canvas aria-hidden)
 *   bottom:    real <h1>, one sentence, primary <a> with visible focus ring
 *   background: #070a0c poster with a static render of the same orb for LCP/fallback
 *
 * Do not place a large DOM headline directly behind the orb's centre; refraction
 * destroys contrast. Keep type in the top/bottom thirds and let the orb own the middle.
 *
 * Reduced motion: render one still frame at rotation 0.4, or swap to the poster image.
 */
