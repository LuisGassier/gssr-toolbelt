# Lienzo — Hero WebGL "El plano que se labra"

Blueprint de escena, presupuesto y fallbacks **antes de escribir código**. Proyecto pequeño: una sola pieza WebGL, scroll nativo, cero assets pesados.

---

## 1. Dirección de arte y concepto

**Idea:** un bloque de piedra caliza dormido en penumbra que, al hacer scroll, se corta por vetas y juntas de cantería, se separa en sillares y vuelve a montarse como un **paño/plano arquitectónico limpio**. "Lienzo" = la superficie donde se dibuja el proyecto; la piedra es el soporte, el plano es el resultado.

- **Paleta:** caliza crema `#D6CCBC` / `#BFB3A0`, sombra azulada `#1B1E21`, luz cálida `#F3E7D2`, acento latón `#B5793F` solo para CTA y foco.
- **Tipografía:** display serif editorial (p. ej. PP Editorial New / Cormorant Garamond) para titulares; sans neutra técnica (Söhne / Inter) para etiquetas y cuerpo. Wordmark **LIENZO** en tracking amplio, siempre en DOM.
- **Sensación:** pesado, lento, táctil. Grano mineral sutil, luz rasante que revela relieve, grietas que se abren por luz. **Nada** de partículas mágicas, bloom, cristales ni neón.
- **Piedra concreta:** caliza con bandas sedimentarias y poros; vetas finas más oscuras. Evitar mármol brillante.

---

## 2. Arquitectura de escena y página

**Contenedor:** sección hero de `400vh` en desktop / `300vh` en móvil con un `<canvas>` sticky a `100vh` (mismo rect que el póster inicial para CLS = 0). Scroll nativo; **sin** Lenis ni GSAP ScrollTrigger (opcional Lenis ≤ 3 KB solo si dirección lo pide).

**Capas:**
1. Póster estático (LCP real: `<picture>` AVIF/WebP + fallback JPEG) visible desde el primer paint.
2. Canvas WebGL encima, `opacity: 0` hasta el primer frame correcto; fade-in de 300 ms.
3. DOM scrollytelling encima: H1, subcopy, 3 principios numerados y CTA, con `aria-hidden="true"` solo en el canvas. Todo el contenido es legible sin WebGL.

**Grafo de escena (1 draw call para la piedra):**
- `StonePlane` — malla procedural en rejilla (~64×96 segmentos, ≈12k triángulos, coste en bytes: 0). El **vertex shader** desplaza la superficie con ruido *ridged/fbm* de 2–3 octavas para dar relieve de cantera. Se subdivide lógicamente en 7–9 placas con atributos por placa: `aPlateId`, `aPlateCenter`, `aPlateNormal`, `aPlatePhase`.
- **Grietas:** textura procedural pregenerada de 512² en R8/RG8 (distancia a juntas + máscara de veta), ≤ 16 KB en KTX2, o máscara Voronoi calculada en shader si se prefiere 0 texturas. Se revela con `uProgress`.
- **Material (1 programa):** piedra procedural en fragment shader — bandas sedimentarias + ruido tileable, normal derivada del height o normal map 512² opcional, iluminación direccional envolvente (`N·L` + wrap), AO falsa en grietas y bordes, rim cálido. Sin PBR completo ni IBL.
- **Luz:** 1 direccional rasante animada por scroll (azimut/elevación) + ambiente. Sin sombras reales (shadow map innecesario).
- **Cámara:** perspectiva FOV 35–40 con rail de 4 keyframes (posición, target, roll leve) interpolados Catmull-Rom sobre el progreso. En el acto final se aleja hasta casi ortografía para leer el "plano".
- **Postproceso:** ninguno dedicado. Tone map, viñeta suave, grano y dithering en el mismo fragment shader. Sin bloom, DOF ni motion blur.

**Actos (progreso `p` 0→1):**

| Acto | Rango | Qué pasa en escena | Cámara / luz | DOM |
|---|---|---|---|---|
| 0. Bloque | 0.00–0.18 | Bloque dormido, polvo mineral muy sutil | 3/4 cercana, penumbra | "Lienzo. Arquitectura en piedra." + "Desliza para labrar" |
| 1. Corte | 0.18–0.45 | Una línea de luz recorre la veta; grietas se abren y dividen el bloque en placas | Travelling lateral rasante, luz baja | Manifiesto en una línea |
| 2. Montaje | 0.45–0.78 | Las placas se separan, rotan y se reordenan en elevación; se insinúan vanos | Retroceso y giro a frontal, luz sube | 3 principios/servicios numerados, entrada/salida ligada a `p` |
| 3. Plano | 0.78–1.00 | Las placas encajan en un paño limpio; wordmark se posa en DOM | Casi ortográfica, luz estable | LIENZO + CTA "Hablemos de tu proyecto" con scrim de contraste |

Al salir del hero, `IntersectionObserver` pausa el rAF y libera recursos; la siguiente sección entra sobre fondo liso.

**Ciclo de carga (sin spinner):**
1. HTML crítico + preload del póster → LCP.
2. Tras `load`/idle e intersección del hero: import dinámico del renderer, compilación de shaders (`KHR_parallel_shader_compile` o `renderer.compile`) y primer frame → fade-in.
3. Si el usuario ya hizo scroll antes del primer frame, el canvas entra directamente en el estado correspondiente a `p`.
4. rAF pausado con pestaña oculta y fuera de viewport.

---

## 3. Presupuesto (proyecto pequeño, carga rápida)

**Stack recomendado:** OGL o WebGL2 propio (≈ 8–15 KB gz) para minimizar peso; si el sitio es React, R3F/Three tree-shaken solo si el equipo lo necesita, asumiendo ~150–170 KB gz y recortando en otros assets. **Decisión a confirmar.**

### Red / carga (móvil 4G, sin fuentes)

| Métrica | Presupuesto |
|---|---|
| Póster LCP | ≤ 60 KB AVIF desktop (~1600 px), ≤ 25 KB móvil (800 px) |
| JS hero (gz) | ≤ 120 KB total; librería gráfica ≤ 20 KB (OGL/raw). Si Three: ≤ 180 KB total y justificar |
| CSS crítico hero | ≤ 12 KB gz |
| Texturas | ≤ 40 KB KTX2 total (512² R8/RG8; normal map opcional) |
| Geometría | 0 KB (procedural) |
| **Total antes de interacción** | **≤ 250 KB gz** (sin fuentes) |
| LCP | ≤ 2.0 s en 4G rápido / móvil medio |
| TBT / INP | TBT ≤ 100 ms; INP ≤ 150 ms |
| CLS | 0 (póster y canvas con mismas dimensiones reservadas) |

### GPU y frame

| Recurso | Presupuesto |
|---|---|
| Triángulos | ≤ 25k (objetivo 12k) |
| Draw calls | 1–2 |
| Programas shader | ≤ 2 (full + lite) |
| Texturas | ≤ 512² (1024² tileable solo si ≤ 100 KB) |
| VRAM | ≤ 24 MB |
| DPR | Desktop `min(dpr, 2)`; móvil `min(dpr, 1.25–1.5)` |
| Resolución adaptativa | Escala interna 0.6–1.0 según frame time (ventana 500 ms) |
| Frame | 60 fps desktop (GPU < 8 ms); ≥ 45–60 fps móvil medio; si no, tope 30 fps y bajar tier |
| JS por frame | ≤ 2 ms (solo lerp de `p` y uniforms) |
| Shader | Vertex ~30–40 ALU; fragment ~60–80 ALU; fbm máx. 3–4 octavas (móvil: 2, sin grano animado) |

**Criterio de corte:** si un frame supera el presupuesto en móvil medio real, se recorta en este orden: (1) grano animado, (2) normal map, (3) subdivisiones y octavas, (4) rail de cámara más simple, (5) tier Lite / póster.

### Contenido
- 400vh desktop / 300vh móvil, 4 bloques de texto, 1 póster (y opcionalmente 3 fotogramas intermedios para el fallback con scroll), 1 CTA.

---

## 4. Fallbacks y degradación

**Detección al arrancar:** `prefers-reduced-motion`, `navigator.connection.saveData`, heurístico de hardware (`hardwareConcurrency ≤ 2` o `deviceMemory ≤ 2`), prueba de contexto WebGL2 → WebGL1, y **benchmark de los primeros ~30 frames**: si el frame medio > 25 ms, bajar calidad; si sigue > 33 ms, pasar a póster.

| Tier | Cuándo | Qué se sirve |
|---|---|---|
| **A — Full** | WebGL2 + hardware capaz + sin reduced-motion/saveData | Escena completa, DPR hasta 2, grano, rail completo |
| **B — Lite** | Móvil / hardware flojo / batería | Misma malla con menos segmentos, sin normal map, fbm 2 octavas, sin grano animado, DPR 1.25, tope 30–45 fps, rail simplificado |
| **C — Póster con scroll** | `prefers-reduced-motion`, `saveData`, low-end, sin WebGL2 | Póster AVIF + (opcional) crossfade de 3–4 fotogramas con `animation-timeline: scroll()` o pequeño JS; sin transforms ligados a scroll si reduced-motion |
| **D — Sin JS** | JS bloqueado/fallido | `<picture>` + HTML semántico completo; landing usable e indexable |

**Reglas adicionales:**
- **Pérdida de contexto:** `webglcontextlost` con `preventDefault()` → congelar en póster; `webglcontextrestored` reintenta una vez; si falla, póster permanente. Error al crear contexto → póster.
- **Fallo de import dinámico o de shader:** try/catch → póster, nunca canvas vacío.
- **Póster = mismo encuadre y grading que el estado `p=0`** (capturado del propio shader) para que el fade-in no dé salto visual.
- **Fuera de viewport / pestaña oculta:** pausar rAF; al volver, reanudar sin acumular delta.
- **Accesibilidad:** canvas `aria-hidden="true"`, textos con contraste AA sobre scrim degradado, foco visible en CTA, scroll por teclado intacto, `prefers-reduced-motion` respetado también en las transiciones DOM, wordmark real en HTML (no en textura).
- **Fuentes:** `font-display: swap` + fallback con métricas ajustadas para no mover el hero.
- **SEO:** H1, servicios y CTA siempre en el DOM; el canvas es decoración.

---

## 5. Orden de trabajo (tras aprobar esto)

1. Validar stack (OGL/raw vs Three), paleta/piedra, copy de los 4 actos y si 400vh es aceptable.
2. Prototipo de 1 shader + bloque gris con rail de cámara y timeline de actos.
3. Medir en un móvil medio real contra el presupuesto; ajustar octavas/DPR antes de añadir DOM.
4. Integrar póster, scrollytelling DOM y ciclo de carga sin spinner.
5. Implementar tiers B/C/D, context loss y reduced-motion.
6. QA final: Lighthouse móvil, CLS, contraste, teclado, prueba con WebGL desactivado y con `saveData`.
