# Quiet Kiln — Motion score y plan de implementación

**Alcance:** solo motion score y plan de implementación del scrollytelling corto (hero con reveal de titular + sección de piezas en horizontal con scroll + cierre de CTA). No incluye diseño visual completo ni código de la web entera.
**Stack:** React 19 + GSAP + ScrollTrigger + Lenis (sin dependencias nuevas).

---

## 1. Dirección de movimiento

**Idea rectora:** «el barro no rebota». El movimiento imita el torno y el horno: arranque firme, salida larga, cero overshoot, cero rebote, cero elasticidad. Nada de `back.out`, `elastic` ni `bounce`.

Tres verbos y un solo gesto por momento:

1. **Revelar** (hero): el titular emerge de detrás de una máscara, como una pieza saliendo del molde. La imagen se abre con un `clip-path` y se asienta con un `scale` mínimo.
2. **Avanzar** (piezas): el scroll vertical se traduce en un desplazamiento horizontal continuo, como la banda de un torno. Una sola capa se mueve (`track`); el resto son acentos cortos.
3. **Asentarse** (CTA): aparición sobria tras soltar el pin, sin coreografía nueva.

Principios:

- El scroll manda: nada de autoplay en bucle ni animaciones infinitas.
- Solo se animan `transform`, `opacity` y un `clip-path` puntual de entrada. Nunca `width`, `height`, `top`, `left`, `filter` ni `box-shadow` en scroll.
- Todo el contenido está visible por defecto en CSS; GSAP establece los estados iniciales solo cuando el movimiento está permitido. Sin JS o con `prefers-reduced-motion` la página queda legible y completa.
- Ritmo lento y aireado: duraciones largas en entradas (`0,9–1,4 s`), acentos cortos (`0,5–0,6 s`). El desplazamiento horizontal no tiene easing (`none`): lo suaviza Lenis.

### Tokens de movimiento

```css
:root {
  --dur-fast: 0.24s;        /* hover / press */
  --dur-base: 0.6s;         /* copias, captions, CTA */
  --dur-slow: 0.9s;         /* títulos enmascarados */
  --dur-line: 1.05s;        /* líneas del H1 */
  --dur-media: 1.4s;        /* apertura de imagen hero */

  --ease-kiln: cubic-bezier(0.16, 1, 0.3, 1);   /* GSAP: "power4.out" / "expo.out" */
  --ease-clay: cubic-bezier(0.33, 1, 0.68, 1);  /* GSAP: "power2.out" */
  --ease-wheel: cubic-bezier(0.65, 0, 0.35, 1); /* GSAP: "power2.inOut" (no se usa en scrub) */

  --stagger-line: 0.08s;
  --reveal-y: 16px;
  --reveal-y-sm: 12px;
}
```

En GSAP se usan eases nativas (`power4.out`, `power2.out`, `none`) para no depender de `CustomEase`. Si se quiere el valor exacto de los tokens, `CustomEase` (incluido en GSAP ≥ 3.13) es opcional.

---

## 2. Motion score

### Mapa de scroll

```
scrollY
0 ─────────── 100svh ───────────────────── +D ───────────── fin
│  Hero (flujo normal)  │  Piezas (pin + scrub)  │  CTA (flujo normal) │
│  intro on-load 1.6s   │  x: 0 → -D             │  reveal once        │
```

- **Hero:** `100svh`, sin pin.
- **Piezas:** sección pinneada. `D = última pieza (borde derecho + gutter) − ancho de viewport`. Con 4 piezas de `clamp(280px, 52vw, 640px)` y `gap: clamp(20px, 3vw, 40px)`, en 1440×900 da `D ≈ 1,4–1,7` alturas de viewport. Es el único tramo largo.
- **CTA:** sección normal tras soltar el pin, reveal una sola vez.

### Beat 0 — Entrada del hero (on load, reloj real)

Dispara al cargar, cuando `document.fonts.ready` resuelva o a los **600 ms** como máximo (lo que ocurra primero). Sin preloader. Si el usuario ya hizo scroll antes de que arranque, se salta el intro y fija el estado final.

| Cue | t (s) | Elemento | Propiedad | De → A | Duración / ease | Notas |
|---|---|---|---|---|---|---|
| 0.1 | 0.00 | `.hero__media` (wrapper) | `clip-path` + `scale` | `inset(10% 6% 10% 6% round 2px)` → `inset(0% 0% 0% 0% round 2px)`; `scale 1.06 → 1` | 1.4 s `power4.out` | Una sola pasada; si se detecta gama baja, sustituir por wrapper `overflow:hidden` + `yPercent 8 → 0` |
| 0.2 | 0.10 | `.hero__eyebrow` | `y`, `opacity` | `12px → 0`, `0 → 1` | 0.6 s `power2.out` | |
| 0.3 | 0.18 | `.hero__title` líneas (3) | `yPercent` dentro de máscara `overflow:hidden` | `115 → 0` | 1.05 s `power4.out`, `stagger: 0.08` | Termina ≈ 1,55 s. Sin rotación ni `skew` |
| 0.4 | 0.50 | `.hero__sub` | `y`, `opacity` | `16px → 0`, `0 → 1` | 0.8 s `power2.out` | |
| 0.5 | 0.66 | `.hero__actions` (grupo) | `y`, `opacity` | `12px → 0`, `0 → 1` | 0.6 s `power2.out` | Botón y enlace juntos |
| 0.6 | 1.00 | `.hero__cue` (línea + texto) | `scaleY` (origen arriba), `opacity` | `0 → 1`, `0 → 0.7` | 0.9 s `power2.out` | Una vez; sin pulso infinito |

Microinteracciones (fuera del scroll, solo `hover`/`focus-visible`/`active`):

| Elemento | Estado | Movimiento | Duración / ease |
|---|---|---|---|
| Botón primario | hover / focus-visible | flecha `x: 0 → 4px`; subrayado `scaleX 0 → 1` | 0.24 s `power2.out` |
| Botón primario | active | `scale 0.98` | 0.12 s `power2.out` |
| Enlace de texto | hover / focus-visible | subrayado `scaleX 0 → 1` | 0.24 s `power2.out` |

### Beat 1 — El hero se aquieta con el scroll (scrub)

Trigger: `trigger: .hero`, `start: "top top"`, `end: "bottom top"`, `scrub: true`, `invalidateOnRefresh: true`. Progreso `p` 0 → 1.

| p | Elemento | Propiedad | De → A | Nota |
|---|---|---|---|---|
| 0 → 1 | `.hero__media img` (hijo, distinto del wrapper del intro) | `yPercent` | `-4 → 4` | Parallax suave; el wrapper del intro no se toca aquí para no pisar `scale` |
| 0 → 1 | `.hero__copy` | `yPercent` | `0 → -8` | La copia sube un poco más rápido que el scroll |
| 0.55 → 0.95 | `.hero__copy` | `opacity` | `1 → 0` | Se desvanece antes de que entre Piezas; no dejar texto a medias |
| 0 → 0.15 | `.hero__cue` | `opacity` | `0.7 → 0` | Desaparece pronto |

Sin pin en el hero. La sección de Piezas entra en flujo normal justo después.

### Beat 2 — Entrada de «Piezas» (una vez)

Trigger sobre el header de la sección: `start: "top 65%"`, `toggleActions: "play none none none"`.

| Orden | Elemento | Propiedad | De → A | Duración / ease | Offset |
|---|---|---|---|---|---|
| 1 | `.pieces__eyebrow` («Piezas / 2024—2026») | `y`, `opacity` | `12px → 0`, `0 → 1` | 0.5 s `power2.out` | 0.00 |
| 2 | `.pieces__title` (líneas enmascaradas) | `yPercent` | `115 → 0` | 0.9 s `power4.out`, `stagger: 0.07` | +0.05 |
| 3 | `.pieces__counter`, `.pieces__progress` | `opacity` | `0 → 1` | 0.5 s `power2.out` | +0.30 |

El resto de la sección (track horizontal) se ve en su posición inicial `x: 0` como avance de lo que viene.

### Beat 3 — Avance horizontal de piezas (pin + scrub)

Estructura: `section.pieces` → `.pieces__pin` (alto `100svh`, `overflow: clip`) → header fijo + `.pieces__track` (flex, `nowrap`). El pin se aplica a la sección.

```ts
// valores función: se recalculan solos en cada refresh, nunca por frame
const getDistance = () =>
  Math.max(0, lastCard.offsetLeft + lastCard.offsetWidth + gutter - window.innerWidth);

const horizontalTween = gsap.to(track, {
  x: () => -getDistance(),
  ease: "none",
  scrollTrigger: {
    trigger: section,
    start: "top top",
    end: () => "+=" + getDistance(),
    pin: true,
    scrub: true,            // Lenis ya suaviza; no sumar scrub: 0.6+
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: handleProgress,
  },
});
```

| Capa | Propiedad | De → A | Disparador / timing | Notas |
|---|---|---|---|---|
| `.pieces__track` | `x` | `0 → -D` | `scrub: true`, `ease: "none"`, pin de principio a fin | Única capa que se mueve de forma continua |
| `.pieces__progress` (barra) | `scaleX` | `0 → 1` | `onUpdate` del máster con `gsap.quickSetter(el, "scaleX")` | Sin estado de React por frame; `transform-origin: left` |
| `.pieces__counter` | texto `01 / 04` | — | Cambia cuando el centro de cada pieza cruza el centro del viewport | Solo escribir el DOM cuando cambia el índice (`lastIndexRef`); no re-renderizar por frame |
| `.piece__media img` (por pieza) | `xPercent` | `-5 → 5` | Trigger por pieza con `containerAnimation: horizontalTween`, `start: "left right"`, `end: "right left"`, `scrub: true`, `ease: "none"` | Parallax interno; da profundidad sin mover la tarjeta |
| `.piece__caption` (por pieza) | `y`, `opacity` | `20px → 0`, `0 → 1` | Trigger por pieza con `containerAnimation: horizontalTween`, `start: "left 72%"`, `duration: 0.6`, `ease: "power2.out"`, `toggleActions: "play none none reverse"` | Solo texto; el índice grande de la pieza puede acompañar con el mismo trigger y `stagger: 0.06` |
| Fin del tramo | — | — | La última pieza entra completa con su gutter derecho visible; el pin se suelta | No dejar hueco vacío al final |

Detalles del score horizontal:

- Cada pieza es un bloque no interactivo (imagen + título + ficha breve). El CTA vive **fuera** del track pinneado, así que no hay elementos enfocables fuera de pantalla atrapados por el pin.
- La pieza siguiente siempre asoma un poco en el borde derecho (card ≈ 52vw) para comunicar que hay avance horizontal.
- Sin `snap` obligatorio: pelearía con Lenis y con el scrub. Si se quisiera imán, usar `snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.4 }, ease: "power2.inOut", delay: 0.05 }` solo en desktop; por defecto **no**.
- No animar `scale` de la tarjeta entera ni `filter`/`blur` al paso: el parallax interno y la caption bastan.

### Beat 4 — Cierre / CTA (fuera del pin, una vez)

Trigger: `start: "top 78%"`, `toggleActions: "play none none none"`, `once: true`.

| Orden | Elemento | Propiedad | De → A | Duración / ease | Offset |
|---|---|---|---|---|---|
| 1 | `.cta__title` (líneas enmascaradas) | `yPercent` | `115 → 0` | 0.9 s `power4.out`, `stagger: 0.07` | 0.00 |
| 2 | `.cta__body` | `y`, `opacity` | `16px → 0`, `0 → 1` | 0.6 s `power2.out` | +0.15 |
| 3 | `.cta__actions` | `y`, `opacity` | `12px → 0`, `0 → 1` | 0.5 s `power2.out` | +0.25 |

### Resumen de duraciones percibidas

| Tramo | Sensación | Reloj / scroll |
|---|---|---|
| Intro hero | 1,6 s, una vez | load |
| Hero → Piezas | ~1 altura de viewport | scroll normal |
| Piezas | 1,4–1,7 alturas de viewport | scroll controlado, 4 piezas |
| CTA | 0,9 s | una vez al entrar |

---

## 3. Reduced motion, táctil y accesibilidad

### Estrategia base: mejora progresiva

- **CSS por defecto = estado final legible.** Hero visible, piezas en lista/grid vertical, CTA visible. Nada de `opacity: 0` en CSS base.
- Los estados iniciales ocultos (`yPercent: 115`, `autoAlpha: 0`, `clip-path`) se aplican **solo dentro de JS** cuando el movimiento está permitido, antes del primer pintado (`useGSAP` / `useLayoutEffect`).
- Sin JS: se ve el grid vertical con todas las piezas y el CTA. Con JS + `prefers-reduced-motion: reduce`: idéntico, sin Lenis ni ScrollTrigger de animación.

### Condiciones con `gsap.matchMedia()`

Un único bloque reactivo; si el usuario cambia la preferencia en caliente, GSAP revierte estilos, destruye pins/triggers y re-ejecuta.

```ts
mm.add({
  motion: "(prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 768px)",
  fine: "(hover: hover) and (pointer: fine)",
}, (ctx) => {
  const { motion, desktop, fine } = ctx.conditions!;

  // 1) Lenis solo con movimiento permitido y puntero fino
  let lenis: Lenis | undefined;
  let raf: ((time: number) => void) | undefined;
  if (motion && fine) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
    lenis.on("scroll", ScrollTrigger.update);
    raf = (time) => lenis!.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
  }

  // 2) Hero: intro + parallax scrub si motion
  if (motion) ctx.add(() => buildHeroIntroAndParallax());

  // 3) Piezas: pin horizontal solo en desktop con motion
  if (motion && desktop) {
    section.classList.add("pieces--pinned");
    ctx.add(() => buildHorizontal(track, section, lastCard));
  } else if (motion) {
    // Móvil con motion permitido: carrusel nativo con snap suave (sin JS de animación)
    section.classList.add("pieces--swipe");
  }
  // reduced motion => sin clases: grid vertical base

  return () => {
    section.classList.remove("pieces--pinned", "pieces--swipe");
    if (raf) gsap.ticker.remove(raf);
    lenis?.destroy();
  };
});
```

Matices:

- **`prefers-reduced-motion: reduce`:** sin Lenis (scroll nativo), sin pin, sin traducción horizontal, sin timelines de intro/CTA, sin parallax. El hero y el CTA aparecen en su estado final; las piezas pasan a grid vertical (2 columnas en desktop, 1 en móvil). Se permiten como mucho transiciones de opacidad ≤ 120 ms en hover/focus o ninguna. Nada de `scroll-behavior: smooth`.
- **Móvil / táctil con motion permitido:** el hero conserva su intro (barata: un solo timeline). Las piezas no se pinnean: `.pieces--swipe` las convierte en carrusel horizontal nativo (`overflow-x: auto`, `scroll-snap-type: x proximity`, `scroll-padding-inline`, barra visible), sin transformaciones ligadas al scroll. Evita el baile del pin con la barra de URL de iOS/Android y el secuestro del scroll táctil. `syncTouch: false` en Lenis.
- **Tablet táctil ancho (≥ 768 px sin hover fino):** `desktop` es true, así que pinnea; si se detecta que el pin va con retraso en táctil, añadir `fine` a la condición del pin horizontal y dejar el carrusel nativo para todo táctil.
- **Breakpoint de reducción:** el hero y el CTA no dependen de `desktop`, solo de `motion`.

### Reglas CSS de respaldo

```css
html { overflow-x: clip; }              /* nunca overflow-x: hidden en body con pin */
.pieces__track { display: grid; gap: var(--gap); }  /* base: grid vertical */

.pieces--pinned .pieces__pin { height: 100svh; overflow: clip; }
.pieces--pinned .pieces__track { display: flex; flex-wrap: nowrap; align-items: center; }

.pieces--swipe .pieces__track {
  display: flex; flex-wrap: nowrap; gap: var(--gap);
  overflow-x: auto; overscroll-behavior-x: contain;
  scroll-snap-type: x proximity; scroll-padding-inline: var(--gutter);
}
.pieces--swipe .piece { flex: 0 0 min(82vw, 420px); scroll-snap-align: start; }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .btn, .link { transition-duration: 0.01ms !important; }
}
```

### Accesibilidad

- **Contenido e intención:** H1 real con texto completo (las líneas partidas llevan `aria-hidden` en los spans decorativos y el texto accesible en el heading, o se usa `SplitText` con `aria: "auto"`); piezas como `<ul>`/`<li>` con `<figure>` + `<figcaption>`; CTA con enlaces reales.
- **Orden de tabulación:** hero → piezas (no enfocables) → CTA. Ningún foco queda dentro del track transformado. Si en el futuro las piezas fueran enlaces, en `focus` mapear el offset de la tarjeta a progreso y hacer `lenis.scrollTo(trigger.start + progreso * D)` (o `window.scrollTo`) antes de que el foco sea visible.
- **Cursor y scroll:** no se oculta el scrollbar en el carrusel táctil; Lenis usa scroll nativo, así que rueda, teclado (Espacio, PageDown, flechas), trackpad y barra funcionan igual. No usar `ScrollTrigger.normalizeScroll` (conflicto con Lenis y táctil).
- **Movimiento:** solo desvanecimientos y desplazamientos cortos; sin parpadeos ni bucle automático; el `scroll cue` no es información imprescindible.
- **Estados:** `:focus-visible` con el mismo tratamiento que hover (subrayado/flecha); el texto animado termina siempre en `opacity: 1` con contraste de diseño intacto.

---

## 4. Plan de implementación

### Estructura de archivos propuesta

```
src/
  motion/
    registerGsap.ts          // gsap.registerPlugin(ScrollTrigger) una vez, lado cliente
    useSmoothScroll.ts       // Lenis + ticker GSAP, limpieza
    useHeroMotion.ts         // intro on-load + parallax scrub
    usePiecesScroll.ts       // pin + track x + captions + progreso/contador
    useCtaReveal.ts          // reveal once
  sections/
    Hero.tsx
    PiecesHorizontal.tsx
    ClosingCta.tsx
  styles/
    motion.css               // tokens, clases .pieces--pinned / .pieces--swipe, reduced motion
```

Dependencias: solo las del stack. `@gsap/react` (`useGSAP`) es opcional; si no está, `useLayoutEffect` + `gsap.context` + `ctx.revert()`. `SplitText` es opcional (GSAP ≥ 3.13); si no, un componente `MaskedLines` con un `<span>` por línea envuelto en un contenedor `overflow: hidden` (las líneas se definen a mano o por medición tras `fonts.ready`).

### Paso 0 — Registro y preparación

- `registerGsap.ts`: `if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);` una sola vez. Configurar `ScrollTrigger.config({ ignoreMobileResize: true })`.
- `motion.css`: tokens, reglas base legibles, clases de modo. Añadir `aspect-ratio`, `width`/`height` explícitos en todas las imágenes y `srcset`/`sizes`; hero con `fetchpriority="high"`, primeras 2 piezas `eager`, el resto `decoding="async"` (son solo 4: cargarlas todas pronto evita pop-in durante el scrub).
- Fuentes con `font-display: swap` y `preload` de la fuente del H1.

### Paso 1 — Lenis integrado con GSAP (`useSmoothScroll` o dentro del `matchMedia`)

```ts
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
lenis.on("scroll", ScrollTrigger.update);
const raf = (time: number) => lenis.raf(time * 1000);
gsap.ticker.add(raf);
gsap.ticker.lagSmoothing(0);
return () => {
  gsap.ticker.remove(raf);
  lenis.destroy();
};
```

- Lenis **solo** en la rama `motion && fine`; en reduced motion no se instancia.
- No usar `scrollerProxy`: Lenis mueve el scroll nativo. Un solo `requestAnimationFrame` (el de GSAP).
- Limpieza obligatoria en StrictMode/HMR: sin ella quedan dos tickers y scroll acelerado.

### Paso 2 — Hero (`useHeroMotion`)

- `useGSAP(() => { ... }, { scope: heroRef })` para que el contexto revierta estilos y triggers al desmontar o al cambiar la media query.
- Estado inicial: set de `yPercent: 115` en líneas, `autoAlpha: 0` en eyebrow/sub/actions, `clip-path`/`scale` en media, solo si `motion`.
- Timeline `paused: true`; se lanza tras `Promise.race([document.fonts.ready, timeout(600)])` comprobando un flag `cancelled` en el cleanup (StrictMode monta/desmonta dos veces y la promesa podría resolver en el montaje cancelado). Si `window.scrollY > 40` al resolver, hacer `tl.progress(1)`.
- Parallax de scroll en un `ScrollTrigger` aparte con `scrub: true`, animando el `<img>` interno (no el wrapper que hace el intro) y `.hero__copy`.
- Llamar `ScrollTrigger.refresh()` una vez tras fuentes + `heroImg.decode()`.

### Paso 3 — Piezas (`usePiecesScroll`)

DOM mínimo:

```tsx
<section ref={sectionRef} className="pieces" aria-labelledby="pieces-title">
  <header className="pieces__header">…eyebrow, h2, contador, barra…</header>
  <div className="pieces__viewport">
    <ul ref={trackRef} className="pieces__track">
      {pieces.map((p, i) => (
        <li key={p.id} ref={i === pieces.length - 1 ? lastCardRef : undefined} className="piece">
          <figure>
            <div className="piece__media"><img … /></div>
            <figcaption className="piece__caption">…</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  </div>
</section>
```

- El header puede vivir dentro del bloque pinneado o justo encima; si está dentro de `.pieces__pin`, el reveal del Beat 2 se dispara antes del pin (`start: "top 65%"`) y permanece visible durante todo el recorrido.
- `buildHorizontal`:
  1. Cachear referencias; `gsap.set(track, { x: 0 })`.
  2. Crear el tween máster con `pin: true`, `scrub: true`, `end` y `x` como funciones (se recalculan en cada refresh, sin lecturas de layout por frame).
  3. `onUpdate`: `progressSetter(self.progress)` con `gsap.quickSetter(progressEl, "scaleX")`; índice activo por centro de tarjeta o por umbral de progreso, actualizando `counterEl.textContent` solo cuando cambia.
  4. Captions y parallax interno con `containerAnimation: horizontalTween`; crear los 8 triggers dentro del mismo contexto para que se reviertan juntos. No pinneable dentro de `containerAnimation`.
  5. `onEnter`/`onLeave`: opcional, añadir/quitar `will-change: transform` del track (o dejarlo fijo solo en `.pieces--pinned .pieces__track`).
- Medición: incluir un spacer final (`::after` flex con `var(--gutter)`) o sumar `gutter` en `getDistance`; comprobar que la última pieza queda completa al final del pin. No leer `offsetLeft` dentro de `onUpdate`.
- Tras cargar las 4 imágenes (`Promise.allSettled(imgs.map(i => i.decode()))`) hacer un `ScrollTrigger.refresh()` único; si `decode` falla, seguir.

### Paso 4 — CTA (`useCtaReveal`)

- Trigger `once: true` a `top 78%`; timeline de 3 pasos con líneas enmascaradas igual que el hero. Sin pin ni scrub.
- Mismo patrón de estados iniciales solo si `motion`.

### Paso 5 — Reduced motion y móvil

- Implementar el `gsap.matchMedia` del punto 3 con las tres condiciones (`motion`, `desktop`, `fine`) y el cleanup completo.
- Verificar que al cambiar la preferencia en DevTools en caliente: se destruyen pin y triggers, desaparecen transforms inline, el grid base queda visible y Lenis se destruye (scroll nativo).
- Verificar sin JS (bloquear scripts en el navegador): hero, 4 piezas y CTA visibles y legibles.
- En móvil: carrusel nativo con snap y barra visible; sin Lenis (`fine` false) y sin pin.

### Paso 6 — Rendimiento (criterios y técnicas)

**Presupuesto:** 60 fps en desktop (frame p95 < 16,7 ms en el tramo horizontal), sin tareas largas (> 50 ms) durante el scrub, CLS < 0,05, LCP < 2,5 s, INP < 200 ms; probar con throttle de CPU 4× y en un portátil/Android de gama media.

Técnicas concretas:

1. **Solo composición:** `transform`, `opacity` y `clip-path` de una sola pasada en el hero. Nada de animar filtros, sombras, `width`/`height` ni `background-position`.
2. **Una capa en movimiento:** solo `.pieces__track` cambia `x` cada frame. `will-change: transform` únicamente en el track mientras está pinneado (y en la media del hero durante el intro); no en todas las tarjetas.
3. **Cero layout thrashing:** medidas (`getDistance`, `offsetLeft`) solo dentro de funciones que GSAP reevalúa en `refresh` (`invalidateOnRefresh: true`), nunca en `onUpdate`. En `onUpdate` solo escrituras (`quickSetter`, `textContent` cuando cambia el índice). Nada de `setState` por frame.
4. **Un solo rAF:** Lenis conducido por `gsap.ticker` con `lagSmoothing(0)`; sin `requestAnimationFrame` propio ni `autoRaf`.
5. **Scrub sin doble inercia:** `scrub: true` + `lerp: 0.1` de Lenis; añadir `scrub: 0.6` suma retraso y sensación pastosa.
6. **Imágenes:** AVIF/WebP responsivos, `srcset`/`sizes` acordes al tamaño real (tarjeta ≈ 52vw como máximo), dimensiones explícitas o `aspect-ratio` para CLS 0; 4 piezas cargadas pronto para que el scrub no dispare cargas; `contain: paint` en `.piece__media` para aislar repintados.
7. **Pinning estable:** `anticipatePin: 1` solo en desktop; `ignoreMobileResize: true`; pin solo cuando existe el modo `pieces--pinned`; en táctil, carrusel nativo. `overflow-x: clip` en `html` (no `hidden` en `body`, que rompe el pin-spacer).
8. **Fuentes:** `document.fonts.ready` con timeout de 600 ms; un único `ScrollTrigger.refresh()` tras fuentes e imágenes decodificadas; evitar refrescos por imagen individual.
9. **Limpieza:** `useGSAP`/`gsap.context` revierte todo (timelines, triggers, pins, estilos inline); `matchMedia.revert()`; destruir Lenis y quitar el ticker. Sin fugas en StrictMode ni HMR.
10. **Medición:** DevTools Performance en el tramo de piezas (buscar long tasks y paints por frame), Rendering → Paint flashing para confirmar que solo se repinta lo mínimo, y Lighthouse móvil para CLS/INP. Si el `clip-path` del hero aparece como coste en gama baja, cambiarlo por máscara `overflow: hidden` + `yPercent`.

---

## 5. Criterios de aceptación (QA)

| Área | Comprobación |
|---|---|
| Hero | Intro completa ≤ 1,7 s; si las fuentes tardan > 600 ms arranca igual; sin parpadeo de contenido oculto; H1 seleccionable y legible por lector de pantalla |
| Piezas (desktop) | El pin empieza en `top top`, la primera pieza está alineada al gutter, la última se ve completa antes de soltar, `D` entre ~1,3 y ~1,9 viewports; barra y contador coherentes |
| Resize | Redimensionar 1440 → 1024 → 1440 recalcula `D` sin recortar la última pieza ni dejar huecos; rotar tablet no rompe el pin |
| Reduced motion | Sin Lenis, sin pin, sin transforms inline, grid vertical completo, scroll nativo; cambio en caliente funciona sin recargar |
| Móvil | Sin pin; carrusel con snap nativo, barra visible, scroll táctil fluido; hero con intro y parallax ligeros |
| Sin JS | Hero, 4 piezas y CTA visibles y navegables |
| Teclado | Orden hero → CTA lógico, foco visible, sin elementos enfocables ocultos en el track |
| Rendimiento | 60 fps en el tramo horizontal con CPU 4×; sin lecturas de layout en scroll; CLS < 0,05; sin animaciones de propiedades de layout |
| Limpieza | StrictMode/HMR sin duplicar tickers ni triggers; cambiar media query varias veces no deja estilos residuales |
| Alcance | Solo hero, sección de piezas y CTA; resto de la landing fuera de este plan |
