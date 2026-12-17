# Gassier Consulting — «Bloque por bloque»

Landing cinematográfica de prueba para las skills `awwwards-*`. Mundo, decisiones y presupuestos en [design.md](design.md).

```bash
npm install
npm run build && npm start   # http://localhost:3000
```

| Ruta | Qué hay |
| --- | --- |
| `app/`, `components/` | Contenido en HTML, menú, formulario y director de scroll |
| `scene/` | Escena three.js: geometría procedural, shaders y cámara por acto |
| `lib/content.ts` | Todo el texto, proyectos y precios |
| `public/posters/` | Capturas de la escena para movimiento reducido, sin JS o sin WebGL |

El formulario no guarda datos: abre WhatsApp con el mensaje escrito. Antes de publicar: confirmar precios y datos, y mover el correo de contacto a uno del dominio si ya existe.
