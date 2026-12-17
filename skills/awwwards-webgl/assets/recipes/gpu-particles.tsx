'use client'

/**
 * GPU particle field: one THREE.Points draw call, vertex-shader flow.
 *
 * Particles live in a pseudo-curl flow field: three out-of-phase sine terms give a
 * divergence-light swirl (true curl noise = ∇ × vector potential, computed by
 * finite differences or analytic derivatives in a GPGPU pass; see 03-backgrounds-and-heroes.md).
 * Because every particle is evaluated independently, there is no simulation
 * texture, no ping-pong FBO and no CPU loop: 14k points cost one draw call.
 *
 * Cost: low on GPU (14k × simple trig in vertex shader; fragment is a soft disc).
 * Fill-rate aware: point sprites are small; cap gl_PointSize so a particle passing
 * the near plane can never bloom into a screen-filling quad.
 */

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const VERT = /* glsl */ `
  attribute vec2 aSeed;        // x: flow phase, y: 0.35..1 (size/twinkle weight)
  uniform float uTime;
  uniform float uDpr;
  uniform float uSize;         // world-ish size, tune 18–34
  uniform float uFlow;         // 0..1.4 displacement amplitude
  uniform float uPointerX;     // -1..1 gentle lean
  uniform float uPointerY;

  varying float vTwinkle;
  varying float vWeight;

  void main() {
    float s = aSeed.x * 6.2831853;
    vec3 p = position;

    // Curl-style flow: layered sines in quadrature, no texture lookups.
    float t = uTime * (0.16 + 0.14 * aSeed.x);
    vec3 flow = vec3(
      sin(p.y * 1.15 + t + s),
      sin(p.z * 1.35 - t * 0.8 + s * 1.7),
      sin(p.x * 1.25 + t * 1.1 + s * 0.6)
    );
    p += flow * (0.22 + 0.50 * uFlow) * (0.5 + aSeed.y);
    // Slow orbit around Y so the cloud never looks frozen.
    float ang = uTime * 0.05 * (0.4 + aSeed.y);
    float ca = cos(ang), sa = sin(ang);
    p.xz = mat2(ca, -sa, sa, ca) * p.xz;
    // Pointer leans the cloud (parallax, not attraction — cheap and elegant).
    p.x += uPointerX * 0.28 * (0.4 + aSeed.y);
    p.y += uPointerY * 0.22 * (0.4 + aSeed.y);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Perspective size attenuation with a hard cap (prevents near-plane white-outs).
    float size = uSize * (0.35 + 0.65 * aSeed.y) * uDpr / max(0.65, -mv.z);
    gl_PointSize = clamp(size, 1.0, 30.0 * uDpr);

    vWeight = aSeed.y;
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.7 + aSeed.x * 1.4) + s * 3.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vTwinkle;
  varying float vWeight;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    // Soft disc: solid bright core + long feathered edge.
    float core = smoothstep(0.50, 0.06, d);
    float alpha = core * core * (0.35 + 0.65 * vTwinkle) * (0.55 + 0.45 * vWeight);
    if (alpha < 0.004) discard;
    vec3 col = mix(uColorA, uColorB, smoothstep(0.25, 0.95, vTwinkle * vWeight));
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`

function makeCloud(count: number) {
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 2)
  let state = 0x9e3779b9
  const rnd = () => {
    // Mulberry32: deterministic layout, so screenshots/tests are stable.
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = 0; i < count; i++) {
    const theta = rnd() * Math.PI * 2
    // A hollow, slightly squashed shell/cloud with a dense core rim.
    const radius = 0.85 + Math.pow(rnd(), 0.65) * 2.6
    const y = (rnd() + rnd() + rnd() - 1.5) * 1.05
    const flat = Math.sqrt(Math.max(0, radius * radius - y * y * 0.6))
    positions[i * 3 + 0] = Math.cos(theta) * flat * 0.92
    positions[i * 3 + 1] = y * 1.02
    positions[i * 3 + 2] = Math.sin(theta) * flat * 0.92
    seeds[i * 2 + 0] = rnd()
    seeds[i * 2 + 1] = 0.35 + rnd() * 0.65
  }
  return { positions, seeds }
}

function Particles({ count }: { count: number }) {
  const { gl } = useThree()
  const points = useRef<THREE.Points>(null!)
  const pointerTarget = useRef(new THREE.Vector2(0, 0))
  const pointer = useRef(new THREE.Vector2(0, 0))

  const { positions, seeds } = useMemo(() => makeCloud(count), [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uSize: { value: 24 },
      uFlow: { value: 0.9 },
      uPointerX: { value: 0 },
      uPointerY: { value: 0 },
      uColorA: { value: new THREE.Color('#f4d2a4') },
      uColorB: { value: new THREE.Color('#63c5c0') },
    }),
    [],
  )

  useEffect(() => {
    uniforms.uDpr.value = gl.getPixelRatio()
  }, [gl, uniforms])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    uniforms.uTime.value += dt
    const k = 1 - Math.exp(-2.8 * dt)
    pointer.current.lerp(pointerTarget.current, k)
    uniforms.uPointerX.value = pointer.current.x
    uniforms.uPointerY.value = pointer.current.y
    if (points.current) {
      points.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.07) * 0.06
    }
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 2]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

export function ParticleField({
  count = 14000,
  active = true,
  lowPower = false,
}: {
  count?: number
  active?: boolean
  lowPower?: boolean
}) {
  const n = lowPower ? Math.min(count, 4500) : count
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lowPower ? 1 : [1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 6.4], fov: 42, near: 0.1, far: 30 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <color attach="background" args={['#05080a']} />
      <Particles count={n} />
    </Canvas>
  )
}

/**
 * Tuning notes
 *  - 8k–16k points is plenty for a 40–55% screen-coverage field. More points mostly
 *    raises overdraw with additive blending and makes the image mushy.
 *  - Use `lowPower` (DPR 1, ≤4.5k points) on coarse-pointer/4-core devices.
 *  - Reduced motion: render a single still frame at uTime = 12 (no loop), or the poster.
 *  - If particles should react to scroll, feed a ref into the vertex shader as a
 *    displacement/rotation uniform; never rebuild buffers per frame.
 */
