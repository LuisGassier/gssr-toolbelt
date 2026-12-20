# Lienzo — Hero WebGL «El plano que se labra»

**Resumen de decisión:** rol **scene** (un único momento 3D en el hero), enfoque **shader + textura primero** sobre **un solo quad fullscreen** en **WebGL2 vanilla** (sin Three/R3F/OGL si se puede; OGL opcional). Sin post-procesado, sin partículas, sin geometría 3D. Peso de la parte WebGL: ~12 kB gz de código + ~130 kB de textura, todo perezoso. Móvil, reduced-motion y Save-Data reciben **póster real de la escena**, nunca el chunk WebGL. **No hay nada medido todavía**: todos los números de abajo son objetivos de presupuesto a validar tras construir.

**Supuestos (no cambian rol, presupuesto ni fallback; confírmalos si no encajan):** landing pequeña, probablemente greenfield o con stack ligero; solo el hero lleva WebGL; el póster es el frame real renderizado en `p=0`; fuentes WOFF2 con licencia comercial/OFL; la textura de piedra será una macro propia o CC0 con licencia registrada.

---

## 1. Prueba de dirección de arte (antes del blueprint)

**Mundo / territorio.** El taller de cantería y la *montea*: la sala de trazado donde el cantero dibuja sobre el plano de piedra antes de labrarlo. No es «estudio de arquitectura = fondo oscuro + tipografía gigante + objeto cromado». Es papel de yeso cálido, caliza recién cortada, línea de grafito y luz rasante de mañana.

**Referencias analizadas**

| Referencia | Qué hace | Qué tomamos | Qué no copiar |
| --- | --- | --- | --- |
| Peter Zumthor — Termas de Vals / Capilla Bruder Klaus | Estratos de piedra apilados y luz rasante que revela el relieve | Dirección de luz rasante desde arriba-izquierda, ritmo de hiladas, silencio material | Fotografía de edificio como hero |
| Tratados de montea (Alonso de Vandelvira, *Libro de trazas de cortes de piedras*, s. XVI) | Geometría dibujada directamente sobre el alzado de piedra | La línea fina de trazado que une titular y losa; el margen desbastado (drafted margin) | Reproducir láminas históricas como textura |
| Giuseppe Penone — *Idee di pietra* | Contraste entre bruto y labrado en una misma pieza | La narración bruto → labrado como gesto de scroll | Sus formas orgánicas |
| Salvatori (páginas de producto de piedra natural) | Macro de veta sobre fondos neutros cálidos, la piedra como dibujo | Encuadre macro, paleta crema/greige, luz de estudio suave | Su UI de ecommerce |
| Editorial de arquitectura (monografías tipo El Croquis / AV): portadas y dobles páginas | Titular serif grande en margen amplio, microdatos y filetes finos sobre papel cálido | Retícula, jerarquía serif + microetiquetas, mucho negativo | Copiar maquetación |

**Asset-vs-shader.** La imagen la llevan **un shader de relieve + una macro de caliza autorizada** (1 albedo 1024² + 1 height 1024² en WebP, decodificadas con `createImageBitmap`; **sin KTX2** porque el transcoder Basis añade ~200 kB de WASM/JS y no compensa para una sola textura en un proyecto pequeño). El shader hace lo que una foto no puede: vestir la piedra con el scroll, con luz direccional coherente y juntas que se cortan al paso del frente de labrado. Sin GLB, sin malla, sin HDRIs. Licencia: macro propia o CC0 (p. ej. ambientCG/Poly Haven) registrada en `CREDITS.md`; fuentes OFL/comerciales con subset latino.

**Paleta y material**

- Fondo yeso `#F2ECE1` (también color de la zona DOM).
- Caliza clara `#E8DFCF`, sombra de piedra `#7D7365`, veta fría `#6E6B62` (muy escasa).
- Tinta grafito `#1B1916` para tipografía.
- Acento siena `#B4552F`, ≤ 5 % de píxeles: solo en el filete de montea, la junta activa y el subrayado del CTA (sobre yeso da ≈ 4,2:1: válido para texto grande/UI, no para cuerpo; para cuerpo usar tinta).
- Un solo material: **caliza estratificada con grano fino y poros**. Luz: key cálida rasante desde arriba-izquierda (~32° respecto a la superficie), relleno frío de cielo desde la derecha a baja intensidad, oclusión barata en poros y juntas. Tone mapping neutro; grano de película 2–3 % y dither de 1 LSB compartidos con un overlay CSS de grano en el DOM.

**Tipografía y composición DOM.** Retícula de 12 columnas sobre yeso. Escritorio: bloque de copia en el 40 % izquierdo (zona siempre en calma, papel liso); losa en el 58–62 % derecho alineada ópticamente, con sombra de contacto suave sobre el papel. Arriba: wordmark «Lienzo» + nav mínima (*Obra · Estudio · Contacto*). Eyebrow «Estudio de arquitectura en piedra». `h1` serif de eje lapidario (p. ej. Instrument Serif o Fraunces, OFL): «La piedra, en su plano.» Una línea. Subtítulo de una frase. CTA principal «Ver obra», secundario «Cuéntanos tu proyecto». Fila inferior de microdatos: «01 Cantera · 02 Montea · 03 Plano» y la pista «Desliza para labrar ↓». La línea de grafito bajo el titular cruza al área de la losa y se encuentra con una junta labrada cuando `p→1` (overlap mínimo, sin tapar texto). Contraste tinta/yeso ≈ **14,9:1**; ningún texto de cuerpo va sobre la piedra.

**Gesto de firma.** *El labrado por scroll*: un frente de cincel recorre la losa en diagonal (abajo-izquierda → arriba-derecha) y va convirtiendo la cara bruta de cantera en un plano de sillería: primero aparece el margen desbastado, luego las hiladas y juntas desplazadas, y la superficie se aplana y aclara. Polvo fino solo dentro de la franja de corte. Un solo gesto, sin órbita automática ni segundo efecto.

**Test de olor a demo (2+ = parar).** Sin poliedros, sin anillos, sin esferas, sin sistema de `Points`, sin glow, sin bloom/CA/DoF, sin material gris por defecto. Un extraño describiría el frame como «una losa de piedra que se está labrando con el scroll», no como «un cubo/campo de ruido». **Poster test:** el frame en `p=0` (y el de `p=1`) funcionan como cartel: titular serif, papel cálido, losa con luz rasante, una franja ya labrada abajo y una línea de montea. Aprobado antes de escribir shader.

---

## 2. Scene blueprint

```yaml
# Input
brand_world: "Lienzo — estudio de arquitectura en piedra natural (obra residencial y pública, cantería, sillería). Audiencia: clientes que encargan piedra como estructura y acabado; mundo del taller, la cantera y la montea."
message: "La piedra no es un acabado: es un plano que se labra y se precisa. El scroll es el gesto del cantero."
role: "scene"   # un único momento 3D en el hero; el resto de la landing es DOM/editorial
page_context: "Hero 100svh + pin corto de 200vh. Nav, eyebrow, h1, copy, 2 CTA y meta viven en HTML semántico encima del canvas. Canvas decorativo (aria-hidden, pointer-events:none)."
stack: "WebGL2 vanilla sobre un solo quad fullscreen (0 kB de librería; OGL 1.0.11 solo si se prefieren helpers). Sin Three/R3F/drei/postprocessing/GSAP: un driver de scroll propio con listeners pasivos rAF-throttled escribe p en un ref."
devices: ["desktop", "mobile", "reduced-motion", "no-WebGL"]
budget:
  initial_kb: 180        # desktop: HTML+CSS+JS del host+fuentes+póster; excluye framework base existente
  mobile: "póster real; 0 kB de WebGL y 0 kB de textura"
  dpr: "clamp [1, 1.5] con techo duro de 2.6 MP de canvas; lowPower 0.75–1"
fallback: ["póster real p=0 (AVIF/WebP) servido en SSR", "still p=1 para reduced-motion", "sin WebGL → póster", "context loss → póster + reintento explícito"]

# Output
blueprint:
  concept: "El plano de piedra que se forma con scroll: una losa de caliza pasa de cara bruta de cantera a sillería labrada (margen desbastado, hiladas, juntas) mediante un frente de cincel que barre en diagonal. Metáfora del oficio de Lienzo: el dibujo (montea) que se convierte en plano construido."
  hero_still: "Frame p=0: papel yeso cálido; a la izquierda titular serif en tinta con línea de grafito; a la derecha una losa caliza con luz rasante de arriba-izquierda, cara bruta estratificada en los dos tercios superiores y una franja labrada limpia con margen desbastado y primera junta en la base. Legible como cartel sin copy. Frame p=1 (estado final): losa enteramente labrada en 3 hiladas con juntas desplazadas y juntas sombreadas; calma total."
  palette_material: "Yeso #F2ECE1, caliza #E8DFCF, sombra #7D7365, tinta #1B1916, acento siena #B4552F (≤5%). Un material: caliza estratificada con veta y poros (albedo+height 1024²). Luz key cálida rasante ~32° arriba-izquierda, fill frío suave derecha, AO barato en poros/juntas; tone mapping neutro; grano 2–3% + dither de 1 LSB, compartido con overlay CSS de grano en el DOM."
  composition_dom: "12 columnas sobre yeso. Escritorio ≥1100px: copy en 40% izquierdo (eyebrow, h1 serif 'La piedra, en su plano.', una frase, CTA 'Ver obra' + 'Cuéntanos tu proyecto', meta inferior), losa en 58–62% derecho con sombra de contacto; línea de montea DOM cruza a la losa y coincide con una junta en p→1. <1100px y tablet: losa arriba 50%, copy debajo en papel. Móvil: póster-only, copy en HTML sobre papel. Canvas aria-hidden, pointer-events:none."
  interaction: "Un solo driver: scroll nativo sobre sección sticky de 200vh escribe p 0→1 (sin pin en reduced-motion ni móvil). Frente de labrado F = y + 0.18x − (1.25p − 0.10) + ruido de baja frecuencia; por debajo del frente, cara labrada (margen desbastado, hiladas, juntas en V, aplanado y aclarado); por encima, bruto. Franja de transición ~6–8% con polvo procedural (specks en shader, sin sistema de partículas). Puntero solo en fine-pointer: parallax de luz/relieve ±10 px equivalentes, lerp k≈5, clamp; sin hover-only info. En p≥0.92 el frente sale y la losa queda en reposo."
  tempo_camera: "Sin cámara 3D: quad ortográfico fullscreen con UV corregidas por aspecto; la 'luz' es fija salvo el micro-parallax de puntero. Ritmo de cantero: p 0–0.12 arranque del frente en la base; 0.12–0.86 barrido diagonal continuo (scrub 0.5–0.6); 0.86–1 asentamiento y hold. Al soltar scroll/puntero el render se detiene (0 rAF en reposo). Sin auto-spin, sin easing con rebote, sin flashes."
  budget: "Detalle en §3. Canvas ≤2.6 MP, DPR clamp [1,1.5], lowPower 0.75–1; 1 draw call, 2 triángulos, 1 programa, 1 textura (2 WebP 1024², ~130 kB), 0 post-passes; shader: 2 taps base + 3 taps de normal + POM 6–8 pasos solo en la franja de transición + ≤2 octavas de ruido; ≤2.5 ms GPU/frame objetivo, ≤4 ms main-thread; chunk WebGL perezoso ≤12 kB gz; póster ≤45 kB desktop / ≤22 kB móvil."
  fallback: "Ladder completo en §4: póster p=0 en SSR con fetchPriority=high (nunca espera a JS ni al canvas); reduced-motion/Save-Data/2G → still p=1 o póster + botón opt-in 'Ver movimiento'; móvil/coarse → póster (sin excepción live-Three); lowPower → 0.75 escala, 4 pasos de relieve, sin polvo, 30 fps y degradación a póster si <28 fps; sin WebGL2 / error de import / fallo de shader / textura 404 → póster limpio sin ruido de consola; webglcontextlost → preventDefault, póster, reintento solo a clic; pestaña oculta/fuera de viewport → pausa y delta clamp 1/30."
files: ["components/hero/hero-stone.tsx (host cliente: modos, IO, visibilidad, error boundary)", "components/hero/stone-stage.ts (renderer WebGL2, quad, carga de textura, ciclo, limpieza)", "components/hero/stone.glsl (vertex + fragment: relieve, frente de labrado, juntas, polvo, grano/dither)", "components/hero/scroll-progress.ts (driver de scroll p → ref)", "public/hero/stone-albedo-1024.webp", "public/hero/stone-height-1024.webp", "public/hero/lienzo-hero-p0-1440.avif (+ -828 y .webp fallback)", "public/hero/lienzo-hero-p1-1440.avif (still reduced-motion)", "CREDITS.md (licencias de textura y fuentes)"]
poster: "public/hero/lienzo-hero-p0-1440.avif (frame p=0 capturado de la escena real, sin texto horneado) + variante móvil lienzo-hero-p0-828.avif; still reducido lienzo-hero-p1-1440.avif"
budget_report: "{ initial_kb_target: 180, mobile_kb_target: 140, webgl_lazy_kb_target: 12, texture_kb_target: 130, draw_calls: 1, triangles: 2, textures: 2, passes: 1, post_passes: 0, measured: 'ninguno aún' }"
a11y: "{ canvas_aria_hidden: true, dom_content: 'h1, copy, nav, CTA y meta en HTML semántico; el canvas es 100% decorativo', contrast_checked: 'tinta #1B1916 sobre yeso #F2ECE1 ≈ 14.9:1; acento siena solo en texto grande/UI; pendiente verificar sobre frame renderizado', controls: 'sin interacción 3D que medie información; scroll nativo; foco visible; opt-in de movimiento como botón real; forced-colors conserva el contenido' }"
verification:
  measured: []
  unverified: ["LCP/INP/CLS de campo y laboratorio", "FPS y ms/frame en hardware real (sobremesa y móvil)", "kB reales tras build (fuentes, póster, chunk, textura)", "contraste sobre el frame más claro/oscuro renderizado", "comportamiento en iOS/Android reales"]
integration_notes: "Montaje en capas: (1) SSR pinta póster + DOM; el host cliente dynamic-importa el stage con ssr:false, sin incluirlo en el bundle inicial. (2) IntersectionObserver (rootMargin 240px) + requestIdleCallback tras load montan el canvas; el stage lee el p actual del driver al montar y hace crossfade póster→canvas ~600 ms tras 1 frame de warm-up. (3) Un solo driver de scroll escribe p en { current: { p } }; si el stage no está montado, el póster muestra p=0 y el DOM no depende de p. (4) El DOM puede leer p con variables CSS para la línea de montea (opcional, CSS scroll-driven animation o rAF throttled). (5) Cleanup: cancelar rAF, quitar listeners pasivos/IO/ResizeObserver/matchMedia, borrar programa/buffers/texturas, loseContext y cero dimensiones del canvas; guardar contra doble init. (6) Ajustables: trazo del frente, nº de hiladas, intensidad de luz, colores por tokens, umbrales de tier."
```

**Mecánica del shader (para que el presupuesto sea verificable):** el fragment shader evalúa la máscara de labrado `dressed = smoothstep(F−w, F+w, y')` sobre coordenadas de losa corregidas por aspecto; mezcla un height bruto (estratos procedurales de 2 octavas + height textura erosionado) con un height labrado (height textura + margen desbastado con estrías de herramienta + juntas en V en 3 hiladas con desplazamiento alterno); deriva normales con diferencias finitas de 3 taps, ilumina con key cálida + fill frío + AO de cavidad; añade veta/poros del albedo, polvo en la franja y termina con grano 2–3 % + dither de 1 LSB después de la conversión a display. Sin bucles dinámicos ni ramas por píxel no uniformes; POM solo dentro de la franja.

---

## 3. Presupuesto (objetivos previos a código — nada medido aún)

### Bytes y carga

| Recurso | Escritorio objetivo | Móvil / reduced-motion / Save-Data |
| --- | --- | --- |
| HTML del documento | ≤ 14 kB gz | igual |
| CSS crítico (hero + host) | ≤ 12 kB gz | igual |
| JS inicial del host (sin WebGL) | ≤ 35 kB gz propios | igual (no descarga el chunk WebGL) |
| Fuentes WOFF2 (subset latino: display + texto) | ≤ 65 kB (solo display con `preload`, `font-display: swap`) | igual |
| **Póster p=0** (AVIF, `fetchPriority=high`, en SSR, dimensiones explícitas, sin lazy) | **≤ 45 kB** (1440×900, q≈50; fallback WebP ≤ 75 kB) | **≤ 22 kB** (828 px de ancho; WebP ≤ 38 kB) |
| **Total transferido inicial** | **≤ 180 kB gz** | **≤ 140 kB** |
| Chunk WebGL perezoso (stage + shaders) | ≤ 12 kB gz (WebGL2 vanilla; con OGL ≤ 40 kB gz) | **0 kB** |
| Texturas (solo tras póster y en idle, escritorio fine-pointer) | albedo 1024² WebP q≈78 ≤ 75 kB + height 1024² gris ≤ 55 kB → **≤ 130 kB**; 0 kB de WASM (sin KTX2/Basis) | **0 kB** |
| Still p=1 para reduced-motion | ≤ 35 kB, solo si aplica `prefers-reduced-motion` | ≤ 20 kB |

LCP es el póster (o el `h1`), nunca el canvas: el póster y el DOM pintan en HTML de servidor; el chunk WebGL y la textura no bloquean la ruta crítica.

### Píxeles, GPU y frame

| Parámetro | Objetivo |
| --- | --- |
| Draw calls / triángulos / pases | **1 / 2 / 1** (0 post-passes, 0 composer) |
| Canvas | Caja CSS del hero; DPR = `min(devicePixelRatio, 1.5, sqrt(2.6e6 / (w·h)))` → ≤ **2.6 MP** (en 1440×900 da DPR ≈ 1.41). Low-power: escala 0.75–1, ≤ 1.3 MP |
| Shader (fragment) | 1 textura; 2 taps base (albedo RGB + height A) + 3 taps de normal + POM 6–8 pasos **solo** en la franja de transición; ≤ 2 octavas de ruido procedural; grano/dither 1 tap hash |
| Frame | Objetivo 60 fps escritorio; ≤ 2.5 ms GPU/frame y ≤ 4 ms main-thread (≈ 0.4 ms reales de JS: solo actualizar uniforms); lowPower 30 fps cap; si < 28 fps sostenidos tras 4 s → bajar a póster para la sesión |
| Reposo | El bucle **se detiene** cuando scroll y puntero están asentados y `p` no cambia; reanuda en scroll/pointer/resize. Pausa con `visibilitychange` e IntersectionObserver; `delta` clamp 1/30 al reanudar |
| VRAM | ≤ 11 MB (dos texturas 1024² con mipmaps + buffers del quad) |
| Asignaciones por frame | 0 (vectores/uniforms preasignados; sin `new` en callbacks; listeners pasivos) |
| Contextos WebGL | 1 |

### Plan de medición (al construir, antes de dar por bueno)

Lab: Lighthouse con 4× CPU y Fast 3G/escritorio → LCP (debe ser el póster), CLS ≈ 0, INP < 200 ms; DevTools Performance → main-thread; tiempo de frame del shader vía `EXT_disjoint_timer_query_webgl2` cuando exista o delta de rAF a 1440×900 DPR 1.5 y en lowPower. Pruebas: 390 px y 1440 px; pestaña oculta; salir/volver 5× (memoria y nº de contextos estables, StrictMode); `WEBGL_lose_context`; WebGL bloqueado; `prefers-reduced-motion` en vivo; Save-Data; cambio de DPR/zoom; orientación. En hardware real (móvil medio Android + iPhone): solo confirmar póster y, si se habilita, tier lowPower. **Los CWV de campo p75 no se afirmarán sin datos de campo.**

---

## 4. Fallbacks (escalera completa)

| Disparador | Qué ve el usuario | Descarga WebGL / textura |
| --- | --- | --- |
| SSR / antes de hidratar / carga lenta | Póster real `p=0` + todo el DOM (h1, copy, CTA, nav, meta) ya pintado. LCP independiente del canvas. | — |
| Escritorio fine-pointer normal | Tras load + idle, monta canvas, 1 frame de warm-up, crossfade póster→canvas ~600 ms; si el scroll ya está en `p>0`, el canvas arranca en ese `p` | Sí, perezoso |
| `prefers-reduced-motion: reduce` (en vivo con `matchMedia`) | Still `p=1` (losa labrada) + DOM completo, sin pin ni animación; botón real «Ver movimiento» que monta la escena con opt-in | No hasta opt-in |
| Save-Data / `effectiveType` 2G | Póster (o still final) + opt-in | No hasta opt-in |
| Móvil / pointer coarse (por defecto) | Póster móvil ≤ 22 kB + DOM; opcional mejora progresiva: 2 stills (p=0→p=1) con crossfade por `animation-timeline: scroll()` solo CSS, sin JS y sin WebGL. **No es una excepción ratificada de live-Three móvil**; si más adelante se quisiera, habría que documentar DPR, bytes y fallback en `design.md` §12 | **0 kB** |
| Low-power escritorio (cores ≤ 4, deviceMemory ≤ 4 o señal de FPS baja) | Escena viva con DPR 1 / render 0.75, 4 pasos de relieve, sin polvo, 30 fps; degradación a póster si sigue por debajo de 28 fps | Sí (reducido) |
| Sin WebGL2 / fallo de creación / fallo de import dinámico / error de compilación de shader / 404 o fallo de decodificación de textura | Póster limpio; estado `no-webgl`; todos los CTA y contenido intactos; sin ruido de consola en producción (se reporta por el canal de errores) | No |
| `webglcontextlost` | `preventDefault()`, se cancela el bucle, se muestra el póster; botón «Reintentar» solo a clic explícito; si vuelve a fallar, póster definitivo en la sesión | No (salvo reintento) |
| Pestaña oculta / hero fuera del viewport | Bucle detenido, sin rAF; al volver, reanuda con `delta` clamp 1/30 y `p` leído del scroll actual | — |
| Desmontaje / cambio de ruta | Limpieza total: rAF, listeners, IO, ResizeObserver, matchMedia, programa, shaders, buffers, texturas, `loseContext`, canvas a 0×0; guarda contra doble init | — |
| Contenido / accesibilidad | Canvas `aria-hidden="true"` y `pointer-events:none`; nunca hay información solo en canvas; foco visible arriba del canvas; contraste AA verificado sobre frame real; sin parpadeos > 3/s | — |

---

## 5. Qué queda fuera (restricciones de alcance)

Sin Three/R3F/drei, sin post-procesado (bloom, DoF, CA), sin partículas `Points`, sin HDRI, sin GLB, sin segundo canvas, sin pin de más de 200vh, sin animación automática en reposo. Cualquier segunda presencia WebGL en la landing (p. ej. distorsión hover en una imagen de obra) queda fuera de este presupuesto y se decidiría aparte como acento de bajo coste.

**Siguiente paso:** con esto aprobado, el orden de implementación es (1) póster + DOM estático y test de cartel a 1440 y 390 px, (2) textura y shader estático en `p=0`/`p=1`, (3) driver de scroll y frente de labrado, (4) puntero y tiers, (5) toda la escalera de fallbacks y medición. Necesito solo dos confirmaciones antes de tocar código: **¿stack real de la landing?** y **¿macro de piedra propia o CC0** (para registrar licencia)?
