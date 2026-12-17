# design.md — Altura Nueve / El patio (v1.0)

Modo: one-shot. Dirección: comp A, elegida por jurado ciego (A > C > B; `.awwwards/verdict-comps.json`).
El dueño de la marca no ha visto ninguna comp.

## 0. Brief y estado

- **Marca:** Altura Nueve, tostador de café de especialidad en Coatepec, Veracruz. Idioma es-MX.
- **Trabajo principal:** entender que se tuesta los martes, comparar tres cafés y pedir por WhatsApp.
- **Estado:** demo. Marca inventada; precios y datos de muestra; el número de WhatsApp es de muestra.
- **Rechazos:** costal/kraft con bolsa al centro y vapor; tres tarjetas de producto; proceso con iconos
  "del grano a tu taza"; testimonios; altitudes, fincas o premios inventados.
- **Licencias:** concreto y madera Poly Haven (CC0); yute Poly Haven (CC0); contorno de México Natural
  Earth (dominio público); Alfa Slab One y Familjen Grotesk (OFL, self-hosted). Grano, rastrillo y dibujos en código.

## 1. Mundo y tesis

- **Mundo:** quien compra mira desde arriba un patio de secado y lee lo que el café escribe.
- **Tesis:** un solo puñado de café hace todo el sitio; el scroll lo rastrilla en otra cosa.
- **Objeto continuo:** los mismos N granos (instancias), nunca aparecen ni desaparecen: se mueven.
- **Rut evitado:** hero café oscuro con bolsa y vapor. **Opuesto evitado:** editorial crema con serif
  itálica.
- **Regla rara:** ninguna imagen que no esté hecha de café (letras, notas de cata, mapa, precio, nueve).
- **Prueba de cambio de marca:** sin logo quedan "los martes", los tres procesos y sus notas dibujadas.
- **Dispositivos propios:** el rastrillo (cursor), nueve montoncitos (navegación), la luz moteada de
  sombra de árbol, el color del piso por capítulo.

## 2. Sistema visual

| Token | Valor | Uso |
| --- | --- | --- |
| `--concreto` | #d3c4a9 | piso claro |
| `--tinta` | #2a140b | texto sobre claro (contraste > 9:1) |
| `--cal` | #f7ecd8 | texto sobre pisos oscuros |
| `--oxido` | #7a2a17 | pintura de piso, acción |
| piso neblina / ladera / cosecha | #a7b7b4 / #d9a449 / #dba99c | piso de cada café |

- **Tipografía:** Alfa Slab One (rótulo pintado; solo titulares y precios), Familjen Grotesk (todo
  lo demás, cuerpo ≥ 17px).
- **Luz:** un sol duro arriba a la izquierda; sombra proyectada por cada grano.
- **Forma:** radios casi nulos, pintura gastada, sin tarjetas.
- **Movimiento:** peso y arrastre; los granos viajan en arco y caen. Nada de fade-up.

## 3. Cromo

| Cromo | Se rechaza | Objeto | Móvil y teclado |
| --- | --- | --- | --- |
| Cabecera | logo + links + pill | logo pintado y marca de pintura "Pedir" | igual, compacto |
| Navegación | barra de links | 9 montones de grano abajo que crecen al recorrer | tira compacta; enlaces nativos |
| Acción | botón redondeado | plancha de pintura óxido sobre concreto | 48px alto |
| Pedido | formulario gris | cuenta en el piso con contadores +/− | botones nativos con etiqueta |
| Cursor | punto | rastrillo que mueve granos y deja surcos | dedo en horizontal; no bloquea scroll |
| Footer | columnas | última línea pintada | — |

## 4. Actos (10 estados, como quedaron construidos)

| # | Capítulo | Formación | Piso | El visitante | Corte |
| --- | --- | --- | --- | --- | --- |
| 0 | Hero | "Tostamos los martes" en montones; rastrillo abriendo surcos | concreto | rastrilla | los granos vuelan y vuelven a ser fruta |
| 1 | Secado | tres patios rastrillados distinto: rayas (lavado), cuajos (honey), anillos (natural) | concreto | rastrilla | todo entra al tambor |
| 2 | Tueste | tambor visto desde arriba, paletas girando, verde → tostado; la cámara se mete a un solo grano que truena ("¡Crac!") | concreto oscuro | controla el tueste con scroll | el grano estalla en dibujos |
| 3 | Neblina | mosaico de cacao / panela / naranja; texto a la izquierda | concreto gris | elige nota, agrega | cambia piso |
| 4 | Ladera | ciruela / miel / almendra; texto a la derecha | tabla | idem | cambia piso |
| 5 | Última Cosecha | fresa / vino / chocolate, dibujo enorme; texto abajo | rosa | idem | el dibujo se abre en mapa |
| 6 | Envíos | México en pergamino, Coatepec en cereza, onda | yute verde | mira | el mapa se junta en cifra |
| 7 | Suscripción | "$240" | yute | agrega | la cifra cubre el patio |
| 8 | Sábados | patio lleno; un barrido descubre "Ven el sábado" | concreto | baja y rastrilla | los granos hacen el 9 |
| 9 | Pedido | un 9 y una nota de papel con la cuenta | tabla | arma pedido, abre WhatsApp | — |

Los dibujos de las notas usan solo café en sus colores (verde, pergamino, miel, cereza, tostado);
los tonos saturados (naranja, morado, rojo) son licencia de ilustración, no colores de tueste.

Momento firma: el patio que escribe (hero) y el grano que truena (tueste).

## 5. Contratos

- **Sin JS / sin WebGL:** todo el texto en HTML sobre concreto; el H1 es el elemento LCP.
- **Movimiento reducido:** sin vuelos ni giro ni rastrillo seguidor; cada capítulo es una foto fija.
- **Teclado:** skip link, nav nativa, botones de notas y contadores reales, foco visible óxido.
- **390px:** formaciones recompuestas (no escaladas), texto abajo, granos más chicos y menos.
- **Presupuesto:** JS < 40 KB gzip, sin librerías de escena (WebGL2 propio); DPR ≤ 1.75; ambiental a
  30 fps; las formaciones se construyen un capítulo por tarea; el grano macro al acercarse el tueste.
- **Desviaciones del skill:** Vite + WebGL2 en lugar de Next.js o three.js (vista cenital: cada grano
  es un quad con altura y normales, ~9,200 instancias). Solo se copió la idea de `readJourney`.

## 6. Voz y copy

Directa, de oficio, en primera persona del plural. Nunca frases de dos tiempos ni adjetivos de
catálogo. Lo que no está en el brief no se afirma (dirección, horario, contenido de la suscripción:
se preguntan por WhatsApp).

## 7. Kill list

Bolsa renderizada; tarjetas; fondo café oscuro genérico; vapor; iconos de proceso; contadores
animados; barra superior de links; fade-up por sección; datos inventados.

## 8. Referencias del jurado (capturadas 2026-12-17)

Regla fijada antes de construir: Site of the Day / Month 2026 de la categoría Food & Drink de
Awwwards, los más recientes que carguen en Chrome headless.

- https://deltacafes.com/en (SOTD 13-nov-2026)
- https://www.agrumeafarm.it/en (SOTD 05-nov-2026)
- https://santionispirits.com/ (SOTM oct-2026; se pulsa "YES" en la puerta de edad)
