'use client'

/**
 * Image hover displacement plane (uMouse, hover intensity, RGB shift).
 *
 * Drop <HoverImage /> inside any R3F <Canvas> (it is a mesh, not a Canvas).
 * Pair it with a real DOM <a>/<figure> link beneath or above it for semantics.
 *
 * Mechanics:
 *  - Pointer UV (e.uv) is stored in a ref on onPointerMove; no re-render per event.
 *  - Hover 0→1 is damped each frame (1 - exp(-k*dt)); it drives displacement + zoom + CA.
 *  - Texel data is decoded to linear-sRGB on sample (texture.colorSpace = SRGBColorSpace),
 *    composed in linear and encoded once by colorspace_fragment.
 *
 * Cost: low–medium (4 texture taps + 2-octave noise on hover; we branch out the
 * displacement path when hover ≈ 0 to keep idle cost tiny).
 */

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

const VERT = /* glsl */ `
  uniform float uHover;
  varying vec2 vUv;
  varying float vLift;
  void main() {
    vUv = uv;
    vLift = uHover;
    vec3 p = position;
    // Subtle physical lift: plane grows 1.5% and leans toward camera on hover.
    p.xy *= 1.0 + 0.015 * uHover;
    p.z += 0.04 * uHover;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uHover;        // 0..1 damped
  uniform vec2  uMouse;        // pointer uv inside the plane, 0..1
  uniform float uAspect;       // plane width / height
  uniform float uRadius;       // falloff radius in aspect-corrected units
  uniform float uStrength;     // displacement strength (default 0.055)
  uniform float uShift;        // chromatic split (default 0.012)
  uniform vec4  uCover;        // xy = uv scale, zw = uv offset (CSS object-fit: cover)
  uniform vec3  uTint;         // hover grade multiplier (keep near 1.0)

  varying vec2 vUv;
  varying float vLift;

  float hash21(vec2 p) {
    p = fract(p * vec2(113.37, 271.89));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
               mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  vec2 coverUv(vec2 uv) {
    return uv * uCover.xy + uCover.zw;
  }

  vec3 sampleImg(vec2 uv) {
    return texture2D(uMap, clamp(coverUv(uv), 0.001, 0.999)).rgb;
  }

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uAspect, 1.0);
    vec2 p = (uv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;
    vec2 toM = p - m;
    float dist = length(toM);
    float falloff = smoothstep(uRadius, 0.0, dist);
    falloff *= falloff; // eased tail, no hard ring

    // Lazy noise: only evaluated while the pointer is near (hover > 0.001).
    vec2 dir = toM / max(dist, 1e-4);
    vec3 col;
    if (vLift > 0.001) {
      float n = vnoise(uv * aspect * 3.4 + vec2(0.0, uTime * 0.18));
      float n2 = vnoise(uv * aspect * 6.8 - vec2(uTime * 0.11, 0.0));
      float swirl = (n - 0.5) + 0.5 * (n2 - 0.5);
      // Lens-like push: pixels bend away from the cursor, with a gentle noise wobble.
      vec2 warp = (dir * falloff * (1.0 + swirl * 0.9) + vec2(-dir.y, dir.x) * swirl * falloff * 0.6)
                  * uStrength * vLift;
      // Slight zoom toward the pointer region.
      warp += (m - p) * falloff * 0.035 * vLift;

      float ca = falloff * vLift * uShift;
      // RGB split along the radial direction only, and only where the lens is active.
      col.r = sampleImg(uv + warp + dir * ca).r;
      col.g = sampleImg(uv + warp).g;
      col.b = sampleImg(uv + warp - dir * ca).b;

      // Add a faint specular sweep across the pushed area.
      col += vec3(0.035) * pow(falloff, 3.0) * vLift * (0.5 + 0.5 * n);
      col *= mix(vec3(1.0), uTint, vLift * 0.65);
    } else {
      col = sampleImg(uv);
    }

    // Vignette + edge burn keeps the image seated in the layout.
    vec2 q = abs(vUv - 0.5) * 2.0;
    float vignette = smoothstep(0.55, 1.05, length(q));
    col *= 1.0 - 0.18 * vignette;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/** Returns vec4(scaleX, scaleY, offsetX, offsetY) that reproduces CSS object-fit: cover. */
function coverTransform(planeAspect: number, imageAspect: number): THREE.Vector4 {
  const s = planeAspect / imageAspect
  if (s > 1) {
    // plane is wider than image: crop top/bottom
    return new THREE.Vector4(1, 1 / s, 0, (1 - 1 / s) / 2)
  }
  // plane is taller than image: crop left/right
  return new THREE.Vector4(s, 1, (1 - s) / 2, 0)
}

export type HoverImageProps = {
  url: string
  /** Width / height of the mesh. Match the CSS box that holds it. */
  aspect?: number
  imageAspect?: number
  radius?: number
  strength?: number
  shift?: number
  tint?: string
  onSelect?: () => void
}

export function HoverImage({
  url,
  aspect = 4 / 3,
  imageAspect,
  radius = 0.42,
  strength = 0.055,
  shift = 0.012,
  tint = '#fff8ef',
  onSelect,
}: HoverImageProps) {
  const { gl } = useThree()
  const map = useTexture(url)
  const mesh = useRef<THREE.Mesh>(null!)

  // v9: useTexture no longer sets colorSpace for custom shaders. Annotate colour maps explicitly.
  useEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
  }, [map, gl])

  const hover = useRef(0)
  const hoverTarget = useRef(0)
  const mouseTarget = useRef(new THREE.Vector2(0.5, 0.5))

  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uAspect: { value: aspect },
      uRadius: { value: radius },
      uStrength: { value: strength },
      uShift: { value: shift },
      uCover: { value: new THREE.Vector4(1, 1, 0, 0) },
      uTint: { value: new THREE.Color(tint) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    uniforms.uMap.value = map
    uniforms.uAspect.value = aspect
    uniforms.uRadius.value = radius
    uniforms.uStrength.value = strength
    uniforms.uShift.value = shift
    uniforms.uTint.value.set(tint)
    const img = map.image as { width?: number; height?: number } | undefined
    const ia = imageAspect ?? (img?.width && img?.height ? img.width / img.height : aspect)
    uniforms.uCover.value.copy(coverTransform(aspect, ia))
  }, [map, aspect, imageAspect, radius, strength, shift, tint, uniforms])

  // R3F pointer events give UV directly. Mutate refs; never call setState here.
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!e.uv) return
    mouseTarget.current.set(e.uv.x, e.uv.y)
  }
  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hoverTarget.current = 1
    gl.domElement.style.cursor = 'pointer'
  }
  const onOut = () => {
    hoverTarget.current = 0
    gl.domElement.style.cursor = ''
  }

  useEffect(() => {
    const canvas = gl.domElement
    return () => {
      canvas.style.cursor = ''
    }
  }, [gl])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30)
    hover.current += (hoverTarget.current - hover.current) * (1 - Math.exp(-9.0 * dt))
    uniforms.uMouse.value.lerp(mouseTarget.current, 1 - Math.exp(-12.0 * dt))
    uniforms.uHover.value = hover.current
    uniforms.uTime.value += dt
  })

  return (
    <mesh
      ref={mesh}
      onPointerMove={onMove}
      onPointerOver={onOver}
      onPointerOut={onOut}
      onClick={() => onSelect?.()}
    >
      <planeGeometry args={[aspect, 1, 1, 1]} />
      <shaderMaterial
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        toneMapped={false}
      />
    </mesh>
  )
}

/**
 * Host sketch (DOM-first, accessible):
 *
 * <figure className="group relative aspect-[4/3] w-full overflow-hidden">
 *   <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
 *     <PerspectiveCamera makeDefault position={[0, 0, 2.4]} fov={35} />
 *     <HoverImage url="/work/01.avif" aspect={4 / 3} onSelect={() => router.push('/work/01')} />
 *   </Canvas>
 *   <figcaption className="pointer-events-none absolute inset-x-4 bottom-4 ...">
 *     <a href="/work/01">Project name</a>
 *   </figcaption>
 * </figure>
 *
 * For a gallery of 6+ tiles, prefer Drei <Image> or one shared Canvas with an
 * instanced/plane gallery. Six separate canvases = six WebGL contexts (browsers
 * cap live contexts around 8–16 and evict the oldest).
 */
