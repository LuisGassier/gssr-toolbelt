# Gassier: dos bocetos de hero

Comps de la primera pantalla, hechos con el flujo nuevo de `awwwards-taste` y `awwwards-3d`.
Sin Blender ni generación de imágenes: geometría en three.js, texturas pintadas en canvas y
HDRI y materiales CC0 de [Poly Haven](https://polyhaven.com).

| Boceto | Mundo | Captura |
| --- | --- | --- |
| A | Talavera: la frase pintada sobre azulejo; la última pieza es el punto | `shots/a-talavera.png` |
| B | Imprenta de tipos móviles: «A la medida» armado letra por letra | `shots/b-imprenta.png` |

Son comps, no el sitio: solo 1440×900, sin movimiento ni versión móvil.

## Reproducir

```bash
npm install
P=../../skills/awwwards-3d/scripts/polyhaven.py
python3 $P get hdri studio_small_08 --out assets --res 1k
for t in walnut_veneer_02 white_maple_veneer clay_plaster; do python3 $P get texture $t --out assets --res 2k; done
cd .. && node ../skills/awwwards-3d/scripts/shoot.mjs --dir . --page gassier-bocetos/a-talavera.html \
  --out gassier-bocetos/shots/a-talavera.png --wait-ready
```

`stage.js` es copia de `skills/awwwards-3d/assets/stage/stage.js`.
