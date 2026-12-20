# Quiet Kiln — Motion score y plan de implementación

**Alcance:** scrollytelling corto de dos actos — hero con reveal del titular + sección de piezas con pan horizontal. Solo score y plan; no se escribe la landing completa. No se añade ninguna librería: se usa el stack existente (React 19 + GSAP + ScrollTrigger + Lenis), sin Motion, sin ScrollSmoother y sin SplitText.

---

## 1. Motion score

**Concepto de movimiento (una línea):** el barro se asienta despacio; al llegar a las piezas, el scroll vertical se convierte en un paseo lateral por el estante del taller.

**Beat firma:** la sección de Piezas (pan horizontal pineado). El hero es un único reveal de carga, sin pin ni scrub, para que el acto lateral conserve todo el impacto.

**Stack:** React 19 + GSAP + ScrollTrigger + Lenis (ya existentes, una sola instancia de scroll suave) · **Smooth scroll:** Lenis (root, lerp 0.1, `respectReducedMotion: true`) · **Reduced motion:** estrategia global — `gsap.matchMedia()` en JS + `@media` en CSS; el hero queda estático sin split y Piezas pasa a scroller horizontal nativo con snap.

> Nota de alcance: no es una landing showcase de página completa, así que no se fuerza el mínimo de 3 mecánicas ni se inventa un tercer pin decorativo. Hay 2 mecánicas (reveal de carga + pan horizontal pineado) y 1 cambio de eje, que es el acto que carga la historia.

| # | Beat / elemento | Propósito | Disparador y rango | Qué se mueve + propiedad | De → a | Duración / stagger / scrub | Easing | Focal | Sustituto reduced motion | Limpieza / rendimiento |
|---|---|---|---|---|---|---|---|---|---|
| 0 | Estado base (sin JS, reduced, chunk fallido) | Contenido siempre legible | Siempre | Nada | Estado final visible | — | — | — | Es el estado por defecto | CSS base = estado final; sin `opacity: 0` en HTML SSR; el texto nunca espera a JS |
| 1 | Hero · titular H1 (máx. 3 líneas autoradas) | Narrativa — gancho de apertura | Carga, al hidratar y pintar (sin esperar fuentes: las líneas están escritas en el JSX) | `yPercent` de cada línea dentro de máscara `overflow: clip` | 115 → 0 | 1.0 s (`DUR.slow`), stagger 0.075 s (`STAGGER.lines`) | `expo.out` | H1 | Sin split ni máscara animada: titular pintado estático | Líneas como `<span>` en el marcado (no SplitText: el H1 es el LCP y no se mide nada); base visible; solo `transform`; `tl.kill()` + `mm.revert()` |
| 2 | Hero · eyebrow + lead + CTA | Orientar / apoyar la entrada | Carga +0.25 s | `y` + `opacity` | 12 px → 0; 0 → 1 | 0.6 s (`DUR.base`), stagger 0.04 s | `power3.out` | Apoyo (no compite con H1) | Visible estático | `from()` dentro de `matchMedia(no-preference)`; CTA legible ≤ ~0.9 s; sin `transition: all` |
| 3 | Hero → Piezas · cue de scroll («Desliza para recorrer el estante» + hairline) | Continuidad / orientación | Carga +0.8 s, una sola vez | `scaleY` de la hairline (origen arriba) + `opacity` del rótulo | 0 → 1 | 0.6 s (`DUR.base`) | `power3.out` | Apoyo | Visible estático, sin animación | Una sola pasada; sin bucle ni rAF propio; el rótulo es texto real, no decorativo |
| 4 | Piezas · pin de sección + track horizontal | Espacial + narrativa — cambio de eje (beat firma) | Scroll: `start: "top top"`, `end: () => "+=" + distance()` con `distance = track.scrollWidth − viewport.clientWidth` | Pin de la **sección** + `x` del **track** | x: 0 → −distance | Timeline normalizada (track `duration: 1`), `scrub: 0.9` | `none` (linear) | Track / piezas | Sin pin ni scrub: el mismo DOM es scroller nativo `overflow-x: auto; scroll-snap-type: x proximity` | `anticipatePin: 1`, `invalidateOnRefresh: true`, `end` por función; `ResizeObserver` en el track → `ScrollTrigger.refresh()`; `tl.kill()`; un solo nodo animado; `overflow: hidden` en el viewport solo dentro de la rama pineada |
| 5 | Piezas · hairline de progreso + índice | Orientación espacial (cuánto queda de estante) | Misma timeline, 0 → 1 | `scaleX` (origen izquierda) de la hairline | 0 → 1 | Misma timeline (scrub) | `none` | Apoyo | Barra estática al 100% / índice textual | Dentro de la misma timeline: sin ScrollTrigger extra, sin estado React por frame, sin lecturas de layout; base CSS `scaleX(1)` |
| 6 | Piezas · imagen de la primera pieza | Continuidad — la pieza «se asienta» al entrar | Misma timeline, 0 → 0.15 | `scale` de la `<img>` | 1.06 → 1 | 0.15 de la timeline | `power3.out` (sub-tween corto) | Apoyo | Escala 1 estática | Solo la primera pieza (no todas: regla de un focal); imagen con `width`/`height` explícitos, `decoding="async"`, primera `eager` |
| 7 | Piezas · tarjeta final de cierre («Fin del estante» + CTA de encargo) | Narrativa — resolución del recorrido | Misma timeline, 0.88 → 1 | `opacity` | 0 → 1 | 0.12 de la timeline | `none` (linear) | Apoyo | Visible estática al final del scroller nativo | Dentro de la misma timeline, sin trigger extra; texto real en el DOM |
| 8 | Piezas → capítulo siguiente (fuera de alcance) | Continuidad / handoff | Al soltar el pin (`end`) | Ninguna propiedad extra: release a flujo vertical normal | — | — | — | — | Flujo normal | Corte limpio con release; sin pin adyacente ni hueco muerto: el siguiente bloque empieza en el mismo viewport de scroll |
| 9 | Micro · hover/focus de tarjetas | Causal — feedback de interacción | `:hover` con puntero fino / `:focus-visible` | `translateY` de la media + subrayado (CSS) | 0 → −4 px | 160 ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Apoyo | Mismo estado en `:focus-visible`; en táctil no hay dependencia de hover | Frecuencia alta → ≤150–160 ms, sin JS ni `@keyframes`; transición explícita de `transform` (nunca `all`) |

### Tokens globales usados
- **Duraciones:** `micro 0.18` · `fast 0.32` · `base 0.6` · `slow 1.0` · `hero 1.2` (sin usar en este recorte) — archivo `src/lib/motion/tokens.ts` + variables CSS espejo.
- **Easings:** `expo.out` = `cubic-bezier(0.16, 1, 0.3, 1)` · `power3.out` = `cubic-bezier(0.22, 1, 0.36, 1)` · `none`/linear solo para scrubs.
- **Stagger:** líneas 0.075 s (`STAGGER.lines`); apoyo 0.04 s (micro-stagger de palabras ≤40 ms).
- **Recorridos:** líneas 115% de su máscara; apoyo 12 px; media 1.06 → 1; hover −4 px.
- **Scrub:** 0.9 s de catch-up (sin easing en el tramo completo; solo el sub-tween de 0.15 lleva ease).
- **Desviaciones documentadas:** se usa `1.0 s` (`slow`) en el H1 en lugar de `hero 1.2`; no se usa SplitText (H1 es LCP y las líneas son fijas); `will-change` se omite en CSS salvo que el perfilado muestre stutter en el track.

### Plan de composición de scroll (compacto) y handoffs
| # | Capítulo | Eje / dirección | Trigger · pin · scrub | Cambio en espacio o estado | Handoff al siguiente | Focal (una cosa) | Reduced motion | Móvil (<768 px) |
|---|---|---|---|---|---|---|---|---|
| 1 | Hero | Vertical, carga | Load, sin pin ni scrub; se suelta al scroll natural | Las líneas del H1 se asientan en su máscara | **Overlap / continuidad:** el header de Piezas entra en flujo vertical mientras el hero sale; nunca fade-out → fade-in; persiste el cue «Desliza…» | Titular H1 | Titular estático, sin split | Igual, sin cambios |
| 2 | Piezas | Vertical → horizontal → vertical (pin) | `top top`; `end: += distance()`; `pin: true`; `scrub: 0.9` | El track cruza el estante en horizontal; la hairline avanza; la primera pieza se asienta; aparece el cierre | **Cut con release:** el pin suelta y el siguiente bloque entra en flujo normal | Pan horizontal del track | Scroller horizontal nativo con `scroll-snap-type: x proximity`; sin pin, sin scrub, sin escala animada; la hairline y el índice quedan estáticos | Mismo fallback nativo; sin pin, sin animación de media; scroll táctil nativo (`syncTouch: false`) |

- **Elemento persistente por costura:** la hairline de progreso + el rótulo «Piezas / el estante» cruzan del hero a Piezas y sobreviven hasta el release.
- **Sin huecos muertos:** el header de Piezas (eyebrow, H2, skip link) está en flujo normal y se ve antes de que arranque el pin; tras el release, el siguiente bloque comienza dentro del mismo viewport de scroll.
- **Sin doble pin:** un único pin en toda la historia; el capítulo siguiente es vertical normal y no hay pins anidados.
- **Presupuesto de scroll:** pin horizontal ≈ 1.2–2.0 vh de scroll (distancia ≈ 1600–1800 px a 1440 px con 5–6 piezas + cierre); tope duro 3.5 vh (si se supera, se quita una pieza, no se acelera el pan). Total del recorte: ≈ 3–4 vh hasta el siguiente bloque. Nunca más de 6 piezas + end cap.
- **Cue visible:** índice «01 — 05» en las tarjetas + hairline de progreso + rótulo «Desliza para recorrer el estante»; copia de tarjeta corta (nombre, técnica/año).
- **Test de gimmick:** el eje horizontal significa recorrer el estante del taller pieza a pieza — el scroll vertical se convierte en pasar la mano por la balda. Si el pan no contara eso, se sustituiría por una lista vertical.

### Plan de reduced motion (resumen)
- **JS (`gsap.matchMedia`)**, nunca solo CSS: las ramas de animación viven en `(prefers-reduced-motion: no-preference)`; en Piezas además `(min-width: 768px)`. En reduced no se crea ni SplitText (no se usa), ni pin, ni scrub, ni tween de escala; el DOM no se toca y el CSS base ya es el scroller nativo con snap.
- **Lenis:** `respectReducedMotion: true` (por defecto, no desactivar) → con reduced fuerza `lerp = 1`, `scrollTo` instantáneo y reacciona en caliente.
- **CSS:** `@media (prefers-reduced-motion: reduce)` anula duraciones de transiciones autoradas (`0.01ms`) y mantiene el layout base; las transiciones de estado (focus, hover, color ≤160 ms) se conservan porque no son disparadores vestibulares.
- **Cambio en vivo:** al pasar a reduce, `gsap.matchMedia` revierte la rama (mata timeline y libera el pin) y el CSS pasa al scroller nativo; al volver a no-preference se re-crea la rama y se refresca.
- **No-JS / chunk fallido:** el HTML/CSS base contiene todo el contenido visible: hero estático, piezas en scroller horizontal nativo; ningún `opacity: 0` esperando JS.

### Plan de móvil y táctil
- **<768 px:** sin pin, sin scrub horizontal, sin miedos: mismo DOM, `.pieces-viewport` con `overflow-x: auto`, `scroll-snap-align: center`, barra de scroll visible y `overscroll-behavior-x: contain`.
- **Táctil:** `syncTouch: false`, `ScrollTrigger.config({ ignoreMobileResize: true })` una vez al arrancar, alturas con `svh` (`100svh`) para que la barra de URL no dispare refreshes; sin hover como única vía de información.
- **Tablet/desktop:** rama pineada solo ≥768 px y con movimiento permitido.

---

## 2. Plan de implementación

### 2.1 Archivos a tocar (nada más)
| Archivo | Rol |
|---|---|
| `src/lib/motion/tokens.ts` | `DUR`, `EASE`, `STAGGER` (espejo de variables CSS `--ease-out-expo`, `--ease-out`, `--dur-base`, …) |
| `src/components/SmoothScrollProvider.tsx` | **Ya existe**: verificar opciones y wiring Lenis + GSAP ticker (no montar una segunda instancia) |
| `src/sections/Hero.tsx` | Marcado estático del hero + reveal del H1 en `useGSAP` + `matchMedia` |
| `src/sections/PiecesRail.tsx` | Lista de piezas + pin horizontal en `useGSAP` + `matchMedia` + `ResizeObserver` |
| `src/styles/pieces-rail.css` (o módulo) | Base nativa (visible), layout pineado solo bajo `(min-width: 768px) and (prefers-reduced-motion: no-preference)`, reglas `reduce` |

### 2.2 Orden de trabajo
1. **Tokens primero:** confirmar/crear `tokens.ts` y las variables CSS espejo. Nada de duraciones mágicas dispersas.
2. **Estático primero:** HTML semántico + CSS base (hero visible, piezas como scroller horizontal nativo con snap). Validar en este punto reduced-motion y JS-off: la página ya debe leerse entera.
3. **Arquitectura de scroll:** confirmar el provider Lenis existente (ver 2.3). Si ya está montado en el layout raíz, no se toca salvo verificar las opciones y el cleanup.
4. **Hero:** reveal del H1 en `useGSAP` (2.4).
5. **Piezas:** rama pineada desktop + fallback nativo + refresh/observer (2.5).
6. **Costuras y accesibilidad:** anchors, skip link, foco, teclado (2.6).
7. **QA:** recorrer la checklist (sección 4) y, si hay navegador, capturar el scroll real (contact sheet / vídeo), no solo capturas por sección.

### 2.3 Lenis + GSAP (verificar / montar una sola vez en el layout raíz)
Puntos de contrato (si el provider ya existe, comprobar que los cumple):
- `ReactLenis root` con `autoRaf: false`, `lerp: 0.1`, `smoothWheel: true`, `syncTouch: false`, `anchors: { offset: 0 }`, `respectReducedMotion: true`, `autoResize: true`, `allowNestedScroll: false`.
- En un `useEffect`: `const update = (t: number) => lenisRef.current?.lenis?.raf(t * 1000); gsap.ticker.add(update); gsap.ticker.lagSmoothing(0); lenis?.on("scroll", ScrollTrigger.update);` y `document.fonts?.ready.then(() => ScrollTrigger.refresh())`.
- Cleanup exacto: `lenis?.off("scroll", ScrollTrigger.update); gsap.ticker.remove(update); gsap.ticker.lagSmoothing(500, 33);` — idempotente en StrictMode; nunca `new Lenis()` a nivel de módulo.
- Importar `lenis/dist/lenis.css` una vez; `scroll-behavior: auto`; **no** crear `scrollerProxy`; **no** añadir ScrollSmoother; un solo dueño de rAF (el ticker de GSAP).
- Una vez al arranque de la app: `ScrollTrigger.config({ ignoreMobileResize: true })`.
- Si el provider existente usara opciones distintas (p. ej. `autoRaf: true` junto con ticker), corregirlas antes de añadir nada; dos relojes duplican la velocidad del scroll.

### 2.4 Hero — reveal del titular sin tocar el LCP
Decisión: **el H1 no se parte con SplitText** (es el elemento LCP y las líneas son fijas y cortas). Se autoran las líneas como `<span>` dentro de máscaras `overflow: clip`, de modo que el HTML servidor ya es el estado final legible.

```tsx
"use client";
// src/sections/Hero.tsx (esquema)
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DUR, EASE, STAGGER } from "@/lib/motion/tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    // Solo con movimiento permitido; en reduce no se crea nada y el DOM queda intacto.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ delay: 0.08 });
      tl.from("[data-hero-line]", {
        yPercent: 115, duration: DUR.slow, ease: EASE.expoOut, stagger: STAGGER.lines,
      }, 0)
        .from("[data-hero-support]", {
          y: 12, opacity: 0, duration: DUR.base, ease: EASE.out, stagger: 0.04,
        }, 0.25);
      return () => tl.kill();
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="hero-title">
        <span className="line-mask"><span data-hero-line className="line">Barro que</span></span>
        <span className="line-mask"><span data-hero-line className="line">guarda silencio.</span></span>
      </h1>
      <p data-hero-support className="hero-lead">Taller de cerámica · Quiet Kiln</p>
      <a data-hero-support className="hero-cta" href="#piezas">Ver las piezas</a>
    </section>
  );
}
```

- **CSS base:** `.line-mask { display: block; overflow: clip; } .line { display: block; }` — visible siempre; compensar ascendentes/descendentes con padding/negative margin, no con `line-height` recortado. Ninguna regla `opacity: 0` en CSS/SSR.
- **Tiempo:** el reveal arranca al hidratar (las líneas son spans autorados, no necesitan medir fuentes); no bloquear el LCP esperando `document.fonts.ready`. Si en SSR se aprecia un salto de pintado→animación, es preferible aceptarlo a ocultar el H1; no añadir una clase que esconda el titular.
- **Si el hero llevara imagen:** revelar como apoyo con `clip-path` + `scale 1.08→1` (receta `clip-reveal-media`, 1.1 s `expo.out`), nunca desde `opacity: 0`; imagen ≤250 KB AVIF/WebP, `fetchPriority="high"`, dimensiones explícitas, sin animarla si es el LCP.
- **Cleanup:** `tl.kill()` + `mm.revert()` (useGSAP revierte además el contexto); sin listeners propios.

### 2.5 Piezas — pin horizontal y fallback nativo

**Marcado (esquema):** `<section aria-labelledby="pieces-title">` con header (eyebrow, `<h2 id="pieces-title">`, cue «Desliza para recorrer el estante», **skip link** `<a href="#after-pieces">Saltar el estante</a>`), `<div ref={viewport} className="pieces-viewport">` → `<ul ref={track} className="pieces-track">` con 5–6 `<li>` (media con `width`/`height`/`aspect-ratio`, número «01…», técnica, título) + `<li data-endcap>` de cierre, y una hairline `<span ref={rail} className="pieces-rail" aria-hidden="true" />`; después `<div id="after-pieces" tabIndex={-1} />`. No poner `tabindex` en el track.

**CSS (base = scroller nativo; solo la media query mejora a pin):**
```css
.pieces-viewport { overflow-x: auto; overscroll-behavior-x: contain;
  scroll-snap-type: x proximity; scrollbar-width: thin; }
.pieces-track { display: flex; gap: clamp(16px, 2vw, 28px); width: max-content;
  margin: 0; padding: 0 var(--page) 24px; list-style: none; }
.pieces-card { flex: 0 0 auto; width: min(78vw, 420px); scroll-snap-align: center; }
.pieces-cardMedia { aspect-ratio: 3 / 4; overflow: hidden; }
.pieces-cardMedia img { display: block; width: 100%; height: 100%; object-fit: cover; }
.pieces-rail { display: block; transform: scaleX(1); transform-origin: left center; } /* estado final */

@media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
  .pieces { height: 100svh; overflow: hidden; display: flex; flex-direction: column; justify-content: center; padding: 0; }
  .pieces-head { position: absolute; top: clamp(20px, 4vh, 48px); left: 0; right: 0; z-index: 2; pointer-events: none; }
  .pieces-head a { pointer-events: auto; }
  .pieces-viewport { overflow: hidden; scroll-snap-type: none; padding-top: 14vh; }
  .pieces-track { align-items: flex-end; padding: 0 8vw 10vh; }
  .pieces-card { width: min(34vw, 420px); }
  .pieces-cardMedia { aspect-ratio: 3 / 3.8; }
}
@media (prefers-reduced-motion: reduce) {
  .pieces-cardLink, .hero-cta { transition-duration: 0.01ms !important; }
}
```
(No poner `will-change` en CSS; si el perfilado muestra stutter en el track, añadirlo solo sobre ese nodo durante la rama pineada y quitarlo al revertir.)

**GSAP (rama pineada + limpieza):**
```tsx
"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EASE } from "@/lib/motion/tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function PiecesRail({ pieces }: { pieces: Piece[] }) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const rail = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
      const tr = track.current!, vp = viewport.current!;
      const distance = () => Math.max(0, tr.scrollWidth - vp.clientWidth); // se relee en cada refresh

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,       // función + invalidateOnRefresh
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Timeline normalizada: el track ocupa 0→1; los acentos usan fracciones exactas.
      tl.to(tr, { x: () => -distance(), duration: 1 }, 0)
        .fromTo(rail.current, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
        .fromTo(tr.querySelector("[data-first-media] img"),
          { scale: 1.06 }, { scale: 1, duration: 0.15, ease: EASE.out }, 0)
        .fromTo(tr.querySelector("[data-endcap]"),
          { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.88);

      // Medidas que cambian tras el primer pintado
      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(tr);
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh).catch(() => {});

      return () => { ro.disconnect(); tl.kill(); };
    });
    return () => mm.revert(); // al salir de la rama: libera pin, spacer y tweens
  }, { scope: section });

  // JSX del header + viewport/track + endcap + rail (ver marcado arriba)
}
```
- **Reglas del pin:** se fija la **sección** y se traslada el **track**; nunca se anida otro pin; el viewport del track lleva `overflow: hidden` solo en la rama pineada; `end` por función para que `invalidateOnRefresh` recalcule al rotar/redimensionar; el pin libera y restaura el spacer al revertir `matchMedia` o desmontar.
- **Medición:** `scrollWidth`/`clientWidth` se leen solo en valores función y en `ResizeObserver`, nunca en callbacks de scroll; ninguna lectura de layout en `onUpdate`; no hay estado React por frame.
- **Imágenes:** primeras 2 `loading="eager"`, resto `lazy`, todas `decoding="async"`, `width`/`height` + `aspect-ratio` para que el ancho del track no cambie al cargar (si cambia, `ResizeObserver` + `ScrollTrigger.refresh()` lo corrigen igualmente).
- **Animaciones de entrada dentro del pin:** una sola timeline; el track es linear; solo el sub-tween corto de la primera imagen lleva ease; no hay parallax por tarjeta (un solo focal).

### 2.6 Costuras, anclas, teclado y foco
- **Anclas:** `#piezas` y `#after-pieces` con `scroll-margin-top` para el header; con Lenis, `anchors: { offset: 0 }` o `lenis.scrollTo(hash, { offset: -headerH })`; mantener `scroll-behavior: auto`.
- **Skip link:** «Saltar el estante» antes del track; nunca smooth-scroll lento — salto nativo o `lenis.scrollTo(target, { immediate: true })` y mover foco al destino (`tabIndex={-1}` + `focus({ preventScroll: true })`).
- **Teclado:** las tarjetas son enlaces/artículos dentro de una lista con nombres accesibles; en el fallback nativo el track es desplazable con teclado; en la versión pineada, con 5–6 tarjetas se acepta que sigan siendo tabulables (o `inert` en las que queden fuera del rango activo si se quiere endurecer); nunca interceptar rueda/táctil ni bloquear el foco; `:focus-visible` con outline visible y sin quedar tapado por el header fijo.
- **Foco bajo pin:** no mover el foco programáticamente al cambiar de tarjeta; ninguna animación debe ocultar el anillo de foco.
- **Handoff de salida:** tras `end`, el pin suelta y el siguiente bloque entra en flujo normal; si se añade en el futuro otro capítulo cinético, separarlo con ~½ viewport de scroll vertical normal, nunca pin sobre pin.

### 2.7 Fallbacks y caminos de fallo
| Fallo | Comportamiento |
|---|---|
| Reduced motion activo (o se activa en caliente) | Sin SplitText, sin pin, sin scrub, sin escala animada: hero estático, piezas en scroller nativo con snap; `gsap.matchMedia` revierte la rama y libera el spacer; Lenis va con `lerp = 1` |
| JS desactivado / chunk bloqueado | HTML+CSS base: hero visible, piezas como scroller horizontal nativo con snap y barra; nada oculto por `opacity: 0` |
| Móvil / tablet <768 px | Misma ruta nativa; sin pin ni scrub; `syncTouch: false`, alturas `svh`, scroll táctil nativo del sistema |
| Lenis no disponible | El scroll nativo manda; ScrollTrigger y los pin/scrub siguen funcionando sin smooth scroll |
| Cambio de ruta / desmontaje | `useGSAP` + `mm.revert()` matan timelines, triggers, pin-spacer y observers; el provider destruye Lenis y restaura `lagSmoothing(500, 33)` |

---

## 3. Rendimiento

- **Presupuesto de stack:** 0 KB de librerías nuevas; se reutilizan GSAP + ScrollTrigger + Lenis ya presentes; imports por plugin (`gsap/ScrollTrigger`, `@gsap/react`), sin barrel completo, sin Motion ni SplitText.
- **Propiedades animadas:** solo `transform` (`yPercent`, `x`, `scaleY`/`scaleX` de la hairline, `scale` de una imagen) y `opacity` (apoyo/cierre). Cero animación de `width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow` o `filter`. `clip-path` solo si el hero llevara imagen (un elemento).
- **Un solo dueño de frame:** GSAP ticker conduce Lenis (`lenis.raf(t * 1000)`), sin `autoRaf`; sin rAF propios; sin `scrollerProxy`; sin bucle ambiental en este recorte.
- **Coste por frame:** sin lecturas de layout en handlers de scroll; sin `setState` por frame; una sola timeline scrubbed; un solo nodo transformado en horizontal; objetivo ≤2 ms de main thread por frame y ningún long task >50 ms durante la entrada o el scroll.
- **`will-change`:** no por defecto; solo en el track si el perfilado demuestra stutter, y retirado al revertir la rama.
- **Imágenes y LCP:** H1 es texto (sin imagen LCP si el hero es tipográfico); si hay imagen de hero, ≤250 KB AVIF/WebP, `fetchPriority="high"`, dimensiones explícitas, nunca `opacity: 0`. Piezas: dimensiones + `aspect-ratio`, primeras 2 eager, resto `lazy`, `decoding="async"`; sin secuencias ni vídeo.
- **Refrescos de ScrollTrigger:** `document.fonts.ready` → `refresh()`; `ResizeObserver` en el track → `refresh()`; resize de ventana lo gestiona ScrollTrigger con `end` por función + `invalidateOnRefresh`; `ignoreMobileResize: true`; tras montar ruta en SPA, `refresh()` + `lenis.resize()` en el siguiente rAF.
- **Limpieza (obligatoria):** `tl.kill()` + `mm.revert()` por sección, `ro.disconnect()`, `split` inexistente, Lenis destruido por el provider y ticker/listener removidos con la misma referencia; sin `overflow` residual en `html`/`body`; StrictMode idempotente.
- **Presupuestos de referencia:** JS de la ruta ≤200 KB gzip total; LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms (p75).

---

## 4. QA (plan — pendiente de ejecutar en navegador)

No hay implementación en el repo todavía: esto es un plan, así que nada de lo siguiente está verificado aún. Al implementar, ejecutar:

- [ ] Scroll rápido arriba→abajo→arriba; reversa a mitad del pin: el track rebobina limpio, no queda atascado ni con spacer roto.
- [ ] Redimensionar 1440→1024→768→390 en mitad del pin/seam: `distance` se recalcula, sin huecos, solapes ni scroll sobrante; rotar móvil.
- [ ] Móvil 390×844: sin pin, scroller horizontal nativo con snap, sin overflow horizontal de página, sin bloqueo de scroll.
- [ ] Reduced motion activado (en caliente y al cargar): hero estático, piezas como scroller nativo, sin scrub/pin/escala; todo el contenido visible y usable.
- [ ] JS desactivado: hero y piezas legibles, nada en `opacity: 0`; enlaces del listado operativos.
- [ ] Teclado: skip link salta el estante y mueve foco; `:focus-visible` visible en tarjetas y CTA, no tapado por el header; orden de tabulación lógico; sin scroll hijack.
- [ ] Consola limpia; entrar/salir de la ruta 5 veces en StrictMode: sin triggers/timelines/observers duplicados ni pin-spacers huérfanos.
- [ ] 0.1× / frame-step: sin pop de líneas del H1 antes del easing, sin texto recortado por la máscara, sin salto del primer frame del pin, sin flash de contenido.
- [ ] Perfilado (CPU 4× si hay herramienta): sin long tasks >50 ms en entrada/scroll; comprobar que no hace falta `will-change`; LCP y CLS dentro de presupuesto.
- [ ] Registrar el recorrido completo (contact sheet/vídeo de 12–24 frames o captura de cada estado clave), no solo capturas por sección.

**No verificado / límites conocidos:** todo el comportamiento es inferido del plan; no se ha ejecutado en navegador ni medido en dispositivo real. El hero SSR puede mostrar un fotograma del titular ya pintado antes del reveal si la hidratación llega tarde (trade-off deliberado para no comprometer LCP ni no-JS). Si en el futuro se añaden más capítulos cinéticos, revisar el presupuesto de scroll total (≤8–10 vh) y la regla de no pins adyacentes.
