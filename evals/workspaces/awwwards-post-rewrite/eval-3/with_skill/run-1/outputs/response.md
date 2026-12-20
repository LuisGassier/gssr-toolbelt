Cambio mínimo hecho en `repo/styles.css`: el botón principal (`.btn-primary`) pasa de degradado índigo/violeta a verde salvia `#637A5B`; el tinte de su sombra se actualizó al mismo verde dentro de esa única regla. No se tocó ningún otro archivo, selector ni estado.

- **Contraste con la etiqueta:** texto blanco sobre `#637A5B` = **4,70:1**, cumple WCAG AA para texto normal (≥ 4,5:1).
- **Hover:** `.btn-primary:hover` solo aplica `scale(1.05)`; el fondo y el texto no cambian, así que el contraste sigue siendo 4,70:1 y legible.
- **Foco:** `.btn` no elimina el `outline` del navegador, por lo que el anillo de foco nativo sigue visible; no se añadió ningún estilo nuevo para no salir del cambio pedido.
- **Alcance:** no se ejecutó el pipeline de `awwwards-taste` (estudios, direcciones, comps, `design.md`, jurado) porque es un micro-cambio. Para un rediseño completo usaría `awwwards-taste`; para rehacer un componente, `awwwards-components`.
