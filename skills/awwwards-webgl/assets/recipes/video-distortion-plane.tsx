'use client'

/**
 * Scroll-reactive video texture plane with distortion (full-bleed, cover).
 *
 * drei's useVideoTexture creates a muted/looping/playsInline <video> and returns a
 * THREE.VideoTexture. We sample it with CSS object-fit: cover math in the shader
 * (so any viewport aspect works without a separate <video> element) and add:
 *   - hover ripple/refraction around the cursor,
 *   - scroll-velocity wave: fast scrolling stretches the image vertically and
 *     adds a little chromatic fringe, then settles when scrolling stops.
 *
 * Performance: one 1080p video decode + one texture sample set per pixel. On mobile,
 * use a 720p H.264/HEVC or AV1 clip with faststart, ≤ 6–10 s loop, ≤ 1.5 MB, muted,
 * and mount only while in view. Pause playback when offscreen: unmount the Canvas
 * or call video.pause() — active={false} here pauses the element via an effect.
 *
 * Reduced motion: do NOT autoplay. Show a poster image and let the user opt in
 * (or use a static 1-frame texture).
 */

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useVideoTexture } from '@react-three/drei'
import * as THREE from 'three'

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D uVideo;
  uniform vec2  uResolution;     // buffer pixels
  uniform float uTime;
  uniform vec2  uMouse;          // 0..1, y up
  uniform float uHover;          // 0..1 damped
  uniform float uScrollVel;      // -1.5..1.5, damped scroll velocity (screens / s)
  uniform float uVideoAspect;    // intrinsic width / height
  uniform float uWarp;           // global warp amount, default 1
  uniform vec3  uInk;            // vignette/grade colour
  uniform float uGrade;          // 0..1 strength of colour grade

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.13, 311.71));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
               mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm3(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.05 + 6.3; a *= 0.5; }
    return s;
  }

  // CSS object-fit: cover for a full-viewport plane.
  vec2 cover(vec2 uv, float viewAspect, float contentAspect) {
    vec2 scale = viewAspect > contentAspect
      ? vec2(1.0, contentAspect / viewAspect)
      : vec2(viewAspect / contentAspect, 1.0);
    return uv * scale + (vec2(1.0) - scale) * 0.5;
  }

  void main() {
    float aspect = uResolution.x / uResolution.y;
    vec2 aUv = vUv * vec2(aspect, 1.0);
    vec2 aMouse = uMouse * vec2(aspect, 1.0);
    vec2 toM = aUv - aMouse;
    float d = length(toM);
    vec2 dir = toM / max(d, 1e-4);

    float hoverFall = smoothstep(0.34, 0.0, d) * uHover;
    float vel = abs(uScrollVel);

    // Noise field + scroll-velocity wave. Vertical displacement grows with scroll speed.
    float n1 = fbm3(aUv * 2.4 + vec2(0.0, uTime * 0.12));
    float n2 = fbm3(aUv * 5.0 - vec2(uTime * 0.09, 0.0) + 3.7);
    vec2 warp = (vec2(n1, n2) - 0.5) * 0.030 * uWarp * (0.28 + 0.72 * uHover);
    warp.y += (n1 - 0.5) * 0.060 * vel * sign(uScrollVel + 1e-4);
    warp += dir * hoverFall * 0.032;
    warp += vec2(-dir.y, dir.x) * hoverFall * 0.010;
    // Slide the frame a touch against scroll for parallax within the cover crop.
    warp.y += uScrollVel * 0.018;

    float fringe = 0.0012 + hoverFall * 0.0038 + vel * 0.0026;
    vec2 baseUv = vUv + warp;
    vec2 uvR = cover(baseUv + vec2(fringe, 0.0), aspect, uVideoAspect);
    vec2 uvG = cover(baseUv, aspect, uVideoAspect);
    vec2 uvB = cover(baseUv - vec2(fringe, 0.0), aspect, uVideoAspect);

    vec3 col;
    col.r = texture2D(uVideo, clamp(uvR, 0.001, 0.999)).r;
    col.g = texture2D(uVideo, clamp(uvG, 0.001, 0.999)).g;
    col.b = texture2D(uVideo, clamp(uvB, 0.001, 0.999)).b;

    // Editorial grade: gentle ink lift in blacks + warm highlight bias.
    col = mix(col, col * vec3(1.035, 1.0, 0.955) + uInk * 0.015, uGrade);

    // Vignette + paper-edge burn.
    vec2 v = (vUv - 0.5) * vec2(0.9, 1.12);
    col *= 1.0 - 0.38 * smoothstep(0.34, 1.02, length(v));
    // Grain after display conversion would be ideal; keep it here subtle and clamp.
    gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
    #include <colorspace_fragment>
    float grain = vnoise(gl_FragCoord.xy * 0.9 + fract(uTime * 0.61) * 137.0) - 0.5;
    gl_FragColor.rgb = clamp(gl_FragColor.rgb + grain * 0.025, 0.0, 1.0);
  }
`

function VideoPlane({ src, active }: { src: string; active: boolean }) {
  const { gl, size } = useThree()
  const texture = useVideoTexture(src, {
    muted: true,
    loop: true,
    playsInline: true,
    start: true,
    preload: 'metadata',
  })

  // Drive playback from `active` (offscreen/tab hidden → pause decode + compositor work).
  useEffect(() => {
    const video = texture.image as HTMLVideoElement | undefined
    if (!video) return
    if (active) {
      const p = video.play()
      if (p) p.catch(() => {})
    } else {
      video.pause()
    }
    return () => {
      // On unmount / dependency change, stop decoding.
      video.pause()
    }
  }, [active, texture])

  const hover = useRef(0)
  const hoverTarget = useRef(0)
  const mouseTarget = useRef(new THREE.Vector2(0.5, 0.5))
  const scrollTarget = useRef(0)
  const scrollSmooth = useRef(0)

  const uniforms = useMemo(
    () => ({
      uVideo: { value: texture },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uScrollVel: { value: 0 },
      uVideoAspect: { value: 16 / 9 },
      uWarp: { value: 1 },
      uInk: { value: new THREE.Color('#0b1d20') },
      uGrade: { value: 0.65 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    uniforms.uVideo.value = texture
  }, [texture, uniforms])

  useEffect(() => {
    uniforms.uResolution.value.set(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio())
  }, [gl, size, uniforms])

  // Scroll velocity: measure in viewport-height units per second, clamp, decay when idle.
  useEffect(() => {
    let lastY = window.scrollY
    let lastT = performance.now()
    let lastEvent = 0
    const onScroll = () => {
      const now = performance.now()
      const dt = Math.max(8, now - lastT) / 1000
      const dy = (window.scrollY - lastY) / Math.max(1, window.innerHeight)
      scrollTarget.current = THREE.MathUtils.clamp(dy / dt, -1.5, 1.5)
      lastY = window.scrollY
      lastT = now
      lastEvent = now
    }
    const timer = window.setInterval(() => {
      if (performance.now() - lastEvent > 90) scrollTarget.current *= 0.6
    }, 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearInterval(timer)
    }
  }, [])

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (e.uv) mouseTarget.current.set(e.uv.x, e.uv.y)
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const k = 1 - Math.exp(-7.0 * dt)
    uniforms.uTime.value += dt
    uniforms.uMouse.value.lerp(mouseTarget.current, 1 - Math.exp(-12.0 * dt))
    uniforms.uHover.value += (hoverTarget.current - uniforms.uHover.value) * k
    scrollSmooth.current += (scrollTarget.current - scrollSmooth.current) * (1 - Math.exp(-8.0 * dt))
    uniforms.uScrollVel.value = scrollSmooth.current
    const video = texture.image as HTMLVideoElement | undefined
    if (video && video.videoWidth > 0) {
      uniforms.uVideoAspect.value = video.videoWidth / video.videoHeight
    }
  })

  return (
    <mesh
      frustumCulled={false}
      onPointerMove={onMove}
      onPointerOver={() => (hoverTarget.current = 1)}
      onPointerOut={() => (hoverTarget.current = 0)}
    >
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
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

export function VideoDistortionPlane({
  src,
  active = true,
  lowPower = false,
}: {
  src: string
  active?: boolean
  lowPower?: boolean
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lowPower ? 1 : [1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <VideoPlane src={src} active={active} />
    </Canvas>
  )
}

/**
 * Encoding & fallback checklist
 *  - Sources: MP4 (H.264 baseline/main, yuv420p, faststart) for compatibility; optional
 *    WebM/AV1 via <source> is not supported by drei's single-src hook — pick one file
 *    per device or write your own video element. Keep 1080p ≤ 6–8 Mbps, short loop.
 *  - iOS: muted + playsInline are mandatory for autoplay. Battery saver / Low Power
 *    Mode may still block autoplay silently; keep a poster visible underneath.
 *  - prefers-reduced-motion / saveData: show the poster, never autoplay.
 *  - Scroll-driven image sequence alternative (see 04-image-media-effects.md): preload ~24–48 WebP/AVIF frames
 *    at 1280 px, map progress→frame index, draw with drawImage + cover math into a 2D
 *    canvas. Better for scrubbable "product spin" sequences than a non-seekable video,
 *    but watch the payload: 36 frames × 70 kB ≈ 2.5 MB. Decode lazily around the
 *    current index and use a decoder/worker if you need 60+ frames.
 */
