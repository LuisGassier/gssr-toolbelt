# design.md — Gassier Consulting / «Bloque por bloque» (v1.0, 2026-12-17)

## 0. Brief, estado y no negociables

- **Marca:** Gassier Consulting, software a medida (software factory), Puebla, México. Idioma: es-MX.
- **Trabajo de la página:** que un dueño o director de pyme (o una dependencia) entienda qué hace Gassier y escriba con su problema.
- **Estado:** demo para probar las skills `awwwards-*`. Los datos son los del negocio (ver §7); el formulario no guarda nada: arma un mensaje de WhatsApp.
- **Ambición:** hielo «tipo igloo», con mundo propio. No se copia geometría, composición, tipografía ni assets de igloo.inc.
- **Rechazos:** HUD y etiquetas mono; rótulos encima de títulos; numeración decorativa; vidrio/glassmorphism en la UI; degradado morado; orbe o toroide flotante; tarjetas iguales en rejilla; contadores animados; testimonios o métricas inventadas; scroll virtual.
- **Licencias:** Bricolage Grotesque y Red Hat Text (OFL, vía next/font). Toda la geometría, shaders y texturas son procedurales y originales. Logos de proyectos: los del propio sitio de Gassier, autorizados por el dueño.

## 1. Mundo y tesis

- **Frase del mundo:** el visitante acompaña una noche en las faldas del Popocatépetl mientras se levanta un iglú bloque por bloque, se refugia dentro y sale al amanecer.
- **Tesis:** un iglú se construye desde adentro y cada bloque se talla para encajar; así se hace el software a la medida.
- **Objeto de continuidad:** el bloque de hielo (hero, dolores congelados, construcción, proyectos, botón, menú, clave final).
- **Rutina de categoría que se evita:** hero oscuro con esfera de partículas, fila de servicios, contadores y bento.
- **Restricción rara:** nada entra con «fade-up». Las cosas se **tallan, apilan, deshielan o escarchan**.
- **Prueba de intercambio:** sin el iglú desaparecen el proceso (hiladas = etapas), la navegación (el domo en corte) y el cierre (falta la clave).
- **Dispositivos propios:** domo en corte como navegación; escarcha como transición; luz ámbar = persona/acción; el volcano marca la hora (noche → amanecer).

## 2. Audiencia, tarea y prueba

- **Quién llega:** dueño, director o gerente de operaciones sin perfil técnico, con un problema («todo está en papel»).
- **En 3 s:** «Hacen software que se ajusta a cómo trabajo, y están en Puebla».
- **Acción principal:** «Cuéntanos tu proyecto» · **Secundaria:** «Ver proyectos».
- **Prueba disponible:** desde 2019, 50+ proyectos, 1M+ registros procesados en producción; Leaxio, Gobierno de Puebla (sin nombres de sistemas), Gravio, DashElect, Arquicore, teclado con IA. Nada más.

## 3. Sistema visual

| Token | Valor | Rol |
| --- | --- | --- |
| `--abyss` | `#07142b` | cielo de noche, fondos oscuros, texto sobre nieve |
| `--glacier` | `#1f5b8f` | sombra del hielo, enlaces sobre claro (AA) |
| `--ice` | `#bfe2f5` | filo del hielo, texto secundario sobre oscuro |
| `--snow` | `#eef5fb` | superficie clara y texto sobre oscuro |
| `--lamp` | `#ffb25a` | único acento: lámpara, acción, foco |
| rosa de alba | `#f29c9c` | solo en el cielo |

- **Tipografía:** Bricolage Grotesque 600–700 en frase normal (sin mayúsculas expandidas) para títulos; Red Hat Text para todo lo demás (familia de la marca). Sin mono.
- **Composición:** texto en un tercio, escena en dos; el lado alterna por acto. Margen `clamp(20px, 5.5vw, 104px)`.
- **Material:** hielo (shader propio: fresnel, burbujas internas, luz que atraviesa los cantos), nieve (ondas y destellos), roca volcánica.
- **Forma:** la UI son **bloques tallados**: esquinas biseladas con `clip-path`, sin radios, sin sombras flotantes.
- **Movimiento:** peso y asentado (`cubic-bezier(.16,1,.3,1)`), la escarcha crece, el bloque cae y se acomoda.
- **Superficies del navegador:** selección ámbar, caret ámbar, barra de scroll glaciar, foco de 2px ámbar.

## 4. Cromo

| Elemento | Se rechaza | Objeto del mundo | Móvil y teclado |
| --- | --- | --- | --- |
| Encabezado | logo · links · pill | firma + **domo en corte** cuyas hiladas se llenan con el scroll + un bloque CTA | firma + botón domo |
| Nav de actos | anclas subrayadas | cada hilada del domo es un capítulo (botón con nombre) | igual, con foco visible |
| Menú móvil | lista a pantalla completa | el domo apilado: un bloque por capítulo, el ancho crece hacia la base | diálogo, Esc cierra, foco atrapado |
| Footer | 4 columnas | el suelo nevado del cierre: una línea de contacto y «volver a la noche» | apilado |
| CTA | pill con flecha | bloque biselado ámbar que se asienta al pulsar | ≥48px |
| Formulario | inputs grises | tres cortes en el bloque: nombre, qué está atorado, tipo (bloques-radio) | inputs nativos, errores en texto |
| Paquetes | tarjetas iguales | lajas de distinta altura apiladas por objetivo | carril con snap |

## 5. Actos y composición de scroll

| Acto | Contenido | Mecánica | Qué cambia | Paso al siguiente |
| --- | --- | --- | --- | --- |
| Noche (hero) | titular, subtítulo, 2 CTA | cámara respira + puntero | — | la cámara gira hacia el campo |
| Congelado | 3 dolores → qué cambia | travelling lateral anclado; cada bloque se **deshiela** | estado: hielo opaco → objeto libre | la cámara vuelve al terreno vacío |
| Bloque por bloque | 8 etapas reales | ensamblaje en espiral guiado por scroll + órbita | espacio: el iglú se levanta | **zoom por la puerta** con escarcha |
| Adentro | 6 proyectos | escena **giratoria** 360° desde el centro | punto de vista interior, luz cálida | escarcha → superficie de nieve |
| Capacidades | 8 servicios | quieto (acordeón) | superficie clara | corte limpio |
| Paquetes | 9 paquetes «desde» | **paneo horizontal** anclado | dirección | la noche regresa ya amaneciendo |
| Alba | formulario + footer | amanecer; la **clave** baja al escribir y encaja al enviar | hora e iglú completo | fin |

- **Mecánicas:** travelling, deshielo, ensamblaje, zoom a través, giro, paneo horizontal (6).
- **Scroll nativo:** `position: sticky` + progreso propio; Lenis solo suaviza. Sin pins de JS ni scroll virtual.
- **Móvil:** misma escena en calidad baja (DPR ≤1.25, sin bloom); paquetes en carril nativo; la escena sube y el texto baja.
- **Reducido / sin JS / sin WebGL:** páginas apiladas normales con pósters capturados de la escena real; todo el texto en HTML.

## 6. 3D y vida dinámica

- **Rol:** protagonista, shader-first, un solo canvas fijo detrás del DOM (`aria-hidden`).
- **Escena:** cielo por shader (estrellas, alba), volcán con nieve y fumarola, terreno de nieve, iglú de bloques curvos únicos + túnel, lámpara, 3 bloques con objeto dentro, 6 lajas de proyecto, nevada.

| Acto | Reposo | Scroll | Puntero | Clic/teclado | Respaldo |
| --- | --- | --- | --- | --- | --- |
| Noche | nieve, llama, fumarola | — | paralaje leve | CTA | póster |
| Congelado | nieve, objetos flotan en el hielo | deshielo | paralaje | — | texto apilado |
| Construcción | llama | bloques vuelan y asientan | paralaje | domo salta a capítulo | póster + lista |
| Adentro | llama parpadea | giro | mirar alrededor | botones de proyecto | lista |
| Paquetes | — | paneo | — | enlaces | carril |
| Alba | nieve, sol | sube el sol | paralaje | escribir baja la clave; enviar la encaja | formulario nativo |

## 7. Contenido y voz

- **Voz:** directa, llana, sin bombo. Nunca suena a folleto de consultora.
- **Titular:** «El software se adapta a tu operación. No tu operación al software.» (línea de marca ratificada; se conserva aunque su cadencia toque un veto del piso de calidad).
- **Fuente de hechos:** `PRODUCT.md`, `lib/projects.ts`, `lib/packages.ts`, `lib/services.ts` del sitio actual (leídos el 2026-12-17).
- **Nota en el formulario:** «Se abre WhatsApp con tu mensaje; tú decides si lo envías.»

## 8. Accesibilidad

Un `h1`, `h2` por acto, landmarks, salto al contenido. Menú con `dialog`. Acordeón con `details`. Errores junto al campo y anunciados. Contraste AA con velos direccionales detrás del texto. `prefers-reduced-motion` desactiva Lenis, sticky y WebGL.

## 9. Presupuestos

LCP = `h1` en HTML. Three.js se importa de forma diferida. DPR ≤1.75 (≤1.25 en táctil). Un canvas. Sin modelos ni texturas descargadas. Render pausado con pestaña oculta y cuando una superficie opaca cubre el canvas.

## 10. Orden y aceptación

Contenido semántico → cromo → escena → director de scroll → pósters → verificación (1440×900 y 390×844, secuencia de scroll, teclado, movimiento reducido, sin WebGL, desbordamiento) → dos pasadas de crítica.

## 11. Lista negra

Parecer un clon gris de igloo.inc; iglú que se vea a cajas lisas; escena como fondo que no cambia; texto ilegible sobre nieve; paneles de vidrio; contadores de «50+»; pingüinos u osos decorativos; aurora boreal (no es de Puebla); etiquetas de telemetría sobre los bloques.

## 12. Teardown en vivo (2026-12-17, 1440×900)

| Referencia | Observado | Principio que se toma | Lo que no |
| --- | --- | --- | --- |
| https://igloo.inc (abeto) | WebGL en tiempo real, geometría Draco, texturas KTX2, scroll virtual, gris monocromo, etiquetas mono | un material de hielo sostiene todo; el objeto dentro del hielo invita | HUD, gris, scroll virtual, túnel de anillos, cubos de portafolio flotando |
| https://lusion.co | 3 canvas, video y WebGL, contenido DOM amplio y claro entre escenas | alternar escena intensa con superficie quieta | rejilla de casos, píldoras |
| https://activetheory.net | 1 canvas continuo, paneles orbitando un eje | un solo mundo, giro como forma de recorrer proyectos | oscuro neón, tipografía mono |

## 13. Decisiones ratificadas y desviaciones

| Decisión | Motivo | Fecha |
| --- | --- | --- |
| Estilo «hielo tipo igloo» | Elegido por el dueño frente a Talavera, papel carbón y telar | 2026-12-17 |
| El móvil sí descarga Three.js, en calidad baja (sin bloom, DPR ≤1.25) | El 3D es la experiencia pedida. Se aparta de la regla de `awwwards-webgl` para heros con póster | 2026-12-17 |
| Sin comps previos ni plantillas aparte (beat sheet, motion score, direction card) | Se condensaron en este archivo; se iteró sobre cuadros renderizados. Se aparta del flujo de `awwwards-taste` | 2026-12-17 |
| Sin GSAP | `position: sticky` + un bucle de progreso bastan; todo es reversible | 2026-12-17 |
| Se conserva «El software se adapta a tu operación. No tu operación al software.» | Línea de marca ratificada; el piso de calidad veta esa cadencia en copy genérico | 2026-12-17 |
