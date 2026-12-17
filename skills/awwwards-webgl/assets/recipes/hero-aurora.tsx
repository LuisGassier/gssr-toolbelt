'use client'

/**
 * Shader hero background: ember/teal "aurora veil" with pointer glow,
 * animated film grain and 8-bit ordered dithering (kills gradient banding).
 *
 * Stack: three@0.187 + @react-three/fiber@9.8 + React 19 (WebGLRenderer).
 * Colour: palette uniforms are THREE.Color (linear-sRGB working space). The
 * fragment shader converts to the renderer output space with colorspace_fragment,
 * THEN adds grain + dither in display space. toneMapped={false} keeps the grade
 * editorial rather than filmic.
 *
 * Host note: mount this from a Client Component via next/dynamic({ ssr: false }).
 * See canvas-host.tsx in this folder for poster/LCP, IntersectionObserver, reduced-motion and
 * context-loss wiring. The shader listens to window pointermove, so the canvas
 * layer itself can stay pointer-events: none beneath real DOM headings/links.
 */

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Clip-space quad: independent of camera. Use with frustumCulled={false}.
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;

  uniform vec2  uResolution;   // drawing-buffer pixels (ratio matters)
  uniform float uTime;         // seconds, advanced by clamped delta
  uniform vec2  uPointer;      // 0..1, y up (already smoothed)
  uniform float uPointerGlow;  // 0..1 smoothed hover presence
  uniform vec3  uBg;           // ink
  uniform vec3  uDeep;         // deep petrol (ribbon body)
  uniform vec3  uEmber;        // burnt orange (hot edge)
  uniform vec3  uCream;        // warm highlight

  varying vec2 vUv;

  // --- original value noise + fbm (quintic interpolation = no grid creases) ---
  float hash21(vec2 p) {
    p = fract(p * vec2(127.13, 311.71));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float sum = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      sum += amp * vnoise(p);
      p = rot * p * 2.03 + vec2(3.1, 7.7);
      amp *= 0.5;
    }
    return sum;
  }

  // Interleaved gradient noise: one cheap, well-distributed dither sample per pixel.
  float ign(vec2 p) {
    return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
  }

  void main() {
    // Aspect-correct, centred coordinates: x in [-aspect/2, aspect/2], y in [-0.5, 0.5]
    float aspect = uResolution.x / uResolution.y;
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    float t = uTime * 0.06;

    // Aurora as a travelling ribbon: a slowly warped centre line + soft falloff.
    float fold = fbm(vec2(p.x * 1.6 + t * 0.4, p.y * 0.9 - t * 0.7) + 2.7);
    float centre = 0.12 + 0.16 * sin(p.x * 2.3 - t * 2.0) + 0.26 * (fold - 0.5);
    float dist = abs(p.y - centre);
    float ribbon = smoothstep(0.30, 0.0, dist);              // core
    float halo = smoothstep(0.62, 0.0, dist);                // atmosphere

    // Vertical curtain rays: stretched noise sampled along the ribbon.
    float rays = fbm(vec2(p.x * 4.2 + fold * 1.8, p.y * 0.7 + t * 1.3) + 11.0);
    rays = smoothstep(0.30, 0.86, rays);
    float energy = ribbon * (0.38 + 0.72 * rays);

    // Compose in linear-sRGB. Keep the ink dominant; light is a guest.
    vec3 col = mix(uBg, uDeep, 0.35 * halo + 0.25 * smoothstep(-0.5, 0.5, p.y));
    col = mix(col, uDeep, clamp(0.55 * ribbon + 0.25 * halo * rays, 0.0, 1.0));
    col = mix(col, uEmber, pow(clamp(energy, 0.0, 1.0), 1.9) * 0.90);
    col = mix(col, uCream, pow(clamp(energy * rays, 0.0, 1.0), 4.2) * 0.62);

    // Pointer glow: a soft warm bloom that follows the cursor, never a hard spotlight.
    vec2 mp = (uPointer - 0.5) * vec2(aspect, 1.0);
    float pd = length(p - mp);
    float glow = exp(-pd * pd * 9.0);
    col += (uCream * 0.55 + uEmber * 0.45) * glow * 0.16 * uPointerGlow;
    col += uDeep * glow * 0.20 * uPointerGlow;

    // Lens falloff: pulls focus to the centre and hides edge stretch on ultrawide.
    float vig = smoothstep(0.35, 1.05, length(p * vec2(0.82, 1.15)));
    col *= 1.0 - 0.42 * vig;
    col = max(col, vec3(0.0));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>

    // Display-space texture: film grain + sub-LSB dither.
    float grain = vnoise(gl_FragCoord.xy * 0.85 + vec2(fract(uTime * 0.71) * 211.0, fract(uTime * 0.43) * 97.0)) - 0.5;
    gl_FragColor.rgb += grain * 0.038;
    gl_FragColor.rgb += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, 1.0);
  }
`

const PALETTE = {
  bg: '#070B0D',
  deep: '#0E3A45',
  ember: '#DE6A3C',
  cream: '#F4D3A2',
} as const

type SceneProps = {
  onReady?: () => void
  onContextLost?: () => void
}

function AuroraScene({ onReady, onContextLost }: SceneProps) {
  const { gl, size } = useThree()
  const material = useRef<THREE.ShaderMaterial>(null!)
  const target = useRef(new THREE.Vector2(0.5, 0.56))
  const hoverTarget = useRef(0)
  const announced = useRef(false)

  // Uniform objects must survive re-renders. THREE.Color parses CSS hex into linear-sRGB.
  const uniforms = useMemo(
    () => ({
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.56) },
      uPointerGlow: { value: 0 },
      uBg: { value: new THREE.Color(PALETTE.bg) },
      uDeep: { value: new THREE.Color(PALETTE.deep) },
      uEmber: { value: new THREE.Color(PALETTE.ember) },
      uCream: { value: new THREE.Color(PALETTE.cream) },
    }),
    [],
  )

  // Resize: R3F already tracks the container with ResizeObserver. Convert CSS size → buffer pixels.
  useEffect(() => {
    const dpr = gl.getPixelRatio()
    uniforms.uResolution.value.set(Math.max(1, size.width * dpr), Math.max(1, size.height * dpr))
  }, [gl, size.width, size.height, uniforms])

  // Pointer: write to refs only. Never setState on pointermove.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight)
      hoverTarget.current = 1
    }
    const onLeave = () => {
      hoverTarget.current = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // Context loss: tell the host so it can show the poster instead of a dead canvas.
  useEffect(() => {
    const canvas = gl.domElement
    const onLost = (event: Event) => {
      event.preventDefault()
      onContextLost?.()
    }
    canvas.addEventListener('webglcontextlost', onLost, false)
    return () => canvas.removeEventListener('webglcontextlost', onLost, false)
  }, [gl, onContextLost])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30) // tab-switch / resume guard
    const u = uniforms
    u.uTime.value += dt
    // Frame-rate independent damping: 1 - exp(-k*dt)
    const k = 1 - Math.exp(-5.5 * dt)
    u.uPointer.value.lerp(target.current, k)
    u.uPointerGlow.value += (hoverTarget.current - u.uPointerGlow.value) * k
    if (!announced.current) {
      announced.current = true
      onReady?.()
    }
  })

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

export type HeroAuroraProps = {
  /** Pause the render loop when the hero is offscreen or the tab is hidden. */
  active?: boolean
  /** Low-power devices: DPR 1, no MSAA. */
  lowPower?: boolean
  onReady?: () => void
  onContextLost?: () => void
}

export function HeroAurora({ active = true, lowPower = false, onReady, onContextLost }: HeroAuroraProps) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lowPower ? 1 : [1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ position: [0, 0, 1], near: 0.1, far: 10 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <AuroraScene onReady={onReady} onContextLost={onContextLost} />
    </Canvas>
  )
}
