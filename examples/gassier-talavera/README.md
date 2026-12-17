# Gassier, sitio «Cada pieza en su lugar»

Landing de una página construida con el flujo de `awwwards-taste` y `awwwards-3d`. Sin Blender
ni generación de imágenes. HDRI CC0 de [Poly Haven](https://polyhaven.com/a/studio_small_08).

```bash
npm install
npm run dev      # o: npm run build && npm run preview
```

| Ruta | Qué hay |
| --- | --- |
| `index.html` | Todo el contenido en HTML |
| `src/tiles.js` | Pintor de Talavera (muro 3D y secciones planas) |
| `src/hero.js` | El muro en three.js |
| `public/posters/` | La misma escena como imagen: LCP, movimiento reducido, sin WebGL |
| `design.md` | Decisiones y resultado del jurado |

`?poster` muestra solo el muro, para regenerar los pósters.

Antes de publicar: agregar capturas reales de los proyectos en `public/shots/<slug>.png`
(`leaxio`, `puebla`, `dashelect`, `arquicore`, `gravio`, `teclado`), confirmar textos y precios,
y usar un correo del dominio.
