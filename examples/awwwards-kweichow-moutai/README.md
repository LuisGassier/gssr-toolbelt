# Kweichow Moutai — «El centro de la mesa»

Landing de demostración para probar las skills `awwwards-*` en su nivel de atrevimiento
`extreme`: un servicio de porcelana azul y blanca que gira con el scroll, 53 copas que se
reforman en cada capítulo y una botella de Moutai renderizada en tiempo real con three.js.

> **Demostración no oficial.** Es un ejercicio de dirección de arte y desarrollo. Kweichow
> Moutai es marca de sus titulares. La página no vende, distribuye ni representa al producto;
> la cata privada, las siete copas de 15 ml, las notas de cata y el pase son contenido de
> ejemplo. El formulario no envía datos: genera un pase en el navegador y un archivo `.ics`.

## Correr

```bash
npm install
npm run dev       # http://127.0.0.1:4173
npm run build && npm run preview
```

## Qué hay

| Archivo | Qué es |
| --- | --- |
| `index.html` | Contenido real en HTML: hero, seis capítulos, formulario, pase y footer |
| `src/art.js` | Texturas y geometrías originales: plato pintado en cobalto, botella, 53 copas, río GLSL |
| `src/world.js` | Escena three.js: mesa giratoria, siete formaciones, cámara, luces y fallbacks |
| `src/chapters.js` | Cámaras, giros de la mesa, keyframes de la botella y aromas |
| `src/style.css` | Sistema visual, composición Sticky/scroll, responsive, movimiento reducido |
| `src/main.js` | Capítulo activo, selector de aroma, «Girar la mesa», formulario, pase, `.ics`, cursor-copa |
| `public/posters/` | Pósters reales capturados de la escena para reduced-motion, sin JS y sin WebGL |
| `comps/` | Los tres comps 1440×900 (mundo A: bodega del río; B: almanaque; C: servicio de porcelana) y el generador de pósters |
| `design.md` | Brief, mundo elegido, storyboard, decisiones, presupuestos, evidencia y límites |
| `.awwwards/` | Estado de los gates, jurados y capturas (ignorado por git salvo estado y veredictos) |

## Interacciones

- **Scroll:** gira la mesa (lazy Susan) y mueve la cámara entre siete estados; el copete
  superior indica capítulo y posición.
- **Girar la mesa:** botón del hero; da una vuelta completa suavizada de la mesa.
- **Aromas:** en «Las siete copas», Salsa / Vainilla / Fruta seca cambian la nota y giran la
  mesa; la elección viaja al pase de cata.
- **Reserva (demo):** valida nombre, correo, ciudad, fecha y comensales; genera un pase con
  folio, permite editarlo y descarga un `.ics` de 90 minutos. Se guarda en `localStorage`.
- **Fallbacks:** sin JS o con `prefers-reduced-motion` se sirve el mismo relato en secciones
  apiladas con pósters de la escena real; el formulario sigue funcionando con JS.

## Recursos y licencias

- **Tipografías (OFL 1.1, auto-hospedadas):** Bodoni Moda (variable latin), Archivo (variable
  latin), Noto Serif SC 700/900 (subconjunto de glifos usados), Ma Shan Zheng (subconjunto).
- **HDRI:** `studio_small_03_1k.hdr` de Poly Haven, CC0 1.0; registrado en
  `public/assets/LICENSES.json`.
- **Geometría, shaders y texturas:** código original en `src/art.js` y `src/world.js`
  (plato, etiqueta, barro, laca, río, vapor). La botella y su etiqueta son una
  interpretación en porcelana azul y blanca hecha en código, no el empaque oficial.

## Verificación

Ver `design.md` §10 para el detalle de gates, jurados, capturas y límites. Resumen:

- `gate.py check ship` → **OPEN** sobre el código final.
- Jurado ciego de comps: mundo C (porcelana) 1.º de 3, aprobado en modo `oneshot`.
- Jurado ciego de hero (código final): **1.º de 4** frente a Monet 100, Monument y Premotio.
- Jurado ciego de journey (código final): **1.º de 4** frente a Premotio, Monument y The
  Content Architecture.
- Capturas: hero 1440×900 y 390×844, secuencia de scroll de 24 frames, `no-js` de página
  completa, `prefers-reduced-motion` en 12 frames, overflow horizontal comprobado de 360 a
  1920 y en landscape 844×390.
- Los «tells» abiertos de los jurados y los límites (solo Chrome headless, sin axe ni campo)
  están en `design.md` §10.
