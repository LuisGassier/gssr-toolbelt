# Gassier: «Cada pieza en su lugar» (2026-12-17)

## Mundo
Un muro de Talavera poblana donde la frase de la marca está pintada a mano sobre los azulejos.
La última pieza es el punto final: el visitante la ve entrar. Software a la medida = cada pieza
se pinta para su lugar. Se descartó el iglú (material sin assets, metáfora prestada).

Aprobado por el dueño: boceto A (`.awwwards/comps/a-talavera.png`). Donde este documento y el
boceto difieran, manda el boceto.

## Público y tarea
Dueño o director de pyme en Puebla. En 3 s: hacen software a la medida aquí. Acción: «Cuéntanos
tu proyecto» (WhatsApp). Secundaria: ver proyectos.

## Tokens
| Token | Valor | Rol |
| --- | --- | --- |
| --cobalt | #142a72 | tinta, campos drenados |
| --cream | #f3ecdf | esmalte, superficie |
| --ochre | #9a5b00 | acento pintado (AA sobre crema) |
| --clay | #a35f3c | junta y canto |
| --ink | #23222b | texto corrido |

Tipografía: Young Serif (rótulo) y Red Hat Text (texto). Esquinas rectas: son azulejos.

## Momento memorable (uno)
Hero en 3D real: la pieza con el final de la frase («n.») flota sobre su hueco, con mortero
peinado; con el scroll entra y la completa. La marca está pintada en el propio muro y debajo
corre un zócalo cobalto. El puntero mueve apenas la cámara. Todo lo demás es tipografía, azulejo plano y contenido real.

## Actos
| Sección | Forma | Fondo |
| --- | --- | --- |
| Hero | muro 3D + mostrador con texto y CTA | crema |
| ¿Qué tienes atorado? | tres problemas y lo que cambia | cobalto |
| Cómo se coloca | 8 etapas en un tablero de azulejos; las esquinas forman rosetas | crema |
| Lo que ya está puesto | 6 proyectos como rótulos; captura real cuando exista | crema |
| Qué hacemos | 8 servicios, acordeón | crema |
| Lista de precios | rótulo pintado con 9 paquetes | cobalto |
| Falta la tuya | formulario y un azulejo que pinta el nombre del visitante | crema |

## Cromo
Mostrador bajo el muro (hero), barra crema con filete doble (resto), menú móvil como tablero de
azulejos en `dialog`, pie con cenefa.

## Accesibilidad y presupuesto
`h1` en HTML; canvas `aria-hidden`; sin JS, sin WebGL, con movimiento reducido o ahorro de
datos: póster del mismo muro y no se descarga three.js. DPR ≤ 1.5; oclusión ambiental solo en
escritorio; render pausado fuera de vista. Foco visible, contraste AA, 390 px sin desborde.

## Pendiente del dueño
Capturas de pantalla reales de los proyectos (`public/shots/<nombre>.png`), confirmar precios y
datos, correo con dominio propio.

## Lista negra
Velo oscuro sobre el muro, tarjetas iguales, logos como prueba única presentada como completa,
segunda escena 3D, contadores, métricas inventadas.

## Referencias del jurado (capturadas 2026-12-17, 1440×900)
Ganadores Site of the Day 2026 en Awwwards: agrumeafarm.it (05-nov), labs.griflan.com (09-dic),
two26.studio (24-nov). Solo para comparar; no se copia nada.

## Resultado del jurado (2026-12-17)

| Ronda | Revisor | Lugar de 4 | Nota |
| --- | --- | --- | --- |
| 1 | subagente | 4.º | Sombra que parecía error, pieza tipo dominó, hueco plano, barra de plantilla |
| 2 | subagente | 2.º | No ciego: heredó nombres del repositorio |
| 2 | proceso aislado | 1.º | Vio el correo de la cuenta, que contiene la marca |
| 3 | proceso aislado | 1.º | Misma limitación |

Ningún revisor fue ciego del todo y los lugares son de una sola primera pantalla a 1440×900
contra agrumeafarm.it, labs.griflan.com y two26.studio. Pendiente de lo señalado en la ronda 3:
el zócalo aún se lee como franja aparte, la lechada corta las letras chicas, las vetas dentro
de las letras y los surcos del mortero se ven generados, los azulejos repiten dos motivos y los
botones son genéricos.
