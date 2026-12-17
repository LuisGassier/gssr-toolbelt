"""Writes index.html: every word of the site is real HTML; the canvas only performs it."""
from urllib.parse import quote
E = "luisgassier.lg@gmail.com"
CAL = "https://calendly.com/luisgassier-lg/30min"
wa = lambda m: "https://api.whatsapp.com/send?phone=522226325668&text=" + quote(m)
ext = 'target="_blank" rel="noreferrer"'
problems = [("Todo vive en papel, hojas de cálculo y correos.", "Un solo sistema donde cada proceso queda registrado, con roles y permisos."),
    ("Tus sistemas no se hablan y alguien captura dos veces.", "Se captura una vez y la información viaja sola a donde se necesita."),
    ("El reporte se arma a mano cada semana.", "Reportes que se generan y se envían solos, con datos al día.")]
steps = [("Evaluación inicial", "Sin costo ni compromiso. Nos cuentas el problema con tus palabras."), ("Diagnóstico", "Llamada gratuita de 30 a 45 minutos para entender cómo trabaja tu equipo."),
    ("Propuesta", "Técnica y comercial. Se cobra, y su costo se descuenta si avanzas."), ("Arranque", "Alcance acotado y confirmado por escrito antes de escribir código."),
    ("Sprints", "Entregas de 1 a 2 semanas. Ves avances, no promesas."), ("Pruebas", "Se revisa y se prueba antes de que llegue a tu gente."),
    ("Lanzamiento", "Puesta en marcha sin detener tu operación, con capacitación."), ("Estabilización", "30 días de acompañamiento. Después, iguala mensual si la quieres.")]
projects = [("Leaxio", "Producto propio, en producción", "Software para negocios de renta: inventario, contratos, cobros y facturación.", "Next.js, PostgreSQL, Stripe", ("https://leaxio.com", "Ver leaxio.com")),
    ("Gobierno de Puebla", "Sector público", "Sistemas a la medida para el gobierno municipal.", "", None),
    ("Gravio", "Control de pesaje en escritorio", "Lee la báscula por puerto serial, imprime el ticket y sigue trabajando sin internet.", "Electron, React, puerto serial", None),
    ("DashElect", "Operación territorial, en producción", "Mapas, metas y captura en campo, aun sin conexión.", "React, Flutter, mapas GIS", None),
    ("Arquicore", "Producto propio, web y móvil", "Bitácora y control de obra, en la web y en el teléfono.", "Next.js, Flutter, Supabase", None),
    ("Teclado con IA", "Proyecto propio, en desarrollo", "Teclado de iPhone que corrige y traduce con IA en el propio teléfono.", "Swift, iOS, Apple Intelligence", None)]
services = [("Software a la medida", "Sistemas internos, plataformas de gestión y portales sobre cómo ya trabaja tu equipo."), ("Automatización", "Tareas, aprobaciones y reportes automáticos para reducir capturas repetidas."),
    ("Aplicaciones web", "Portales y herramientas desde el navegador, con tus usuarios, permisos y procesos."), ("Aplicaciones móviles", "Para clientes y equipos en campo, conectadas con tu operación."),
    ("Datos e IA aplicada", "Ordenamos tus datos para decidir con información confiable. IA solo cuando conviene."), ("Integraciones y APIs", "Conectamos sistemas nuevos y heredados para que dejen de ser islas."),
    ("Migración a la nube", "Por etapas y sin detener el servicio que hoy da tu empresa."), ("Ciberseguridad", "Revisamos dónde está expuesta tu información y cerramos las brechas.")]
prices = [("Diagnóstico Rápido", 1500, "Sesión de 60 a 90 minutos y reporte por escrito."), ("Automatiza YA", 3500, "Una tarea manual repetitiva, automatizada."), ("Landing Express", 4500, "Una sola hoja para validar tu oferta, en 5 a 7 días hábiles."),
    ("Asistente IA", 5500, "Chatbot de preguntas frecuentes en tu sitio o WhatsApp Business."), ("Combo Negocio Digital", 7000, "Landing, una automatización, analítica y capacitación."), ("Web App a la Medida", 9000, "Hasta 2 módulos, base de datos, panel y accesos."),
    ("App Móvil Básica", 14000, "iOS o Android, hasta 4 pantallas, lista para publicarse."), ("Combo Startup MVP", 18000, "Primera versión funcional para validar con usuarios."), ("App con IA", 20000, "Una función de IA integrada a tu operación.")]
rail = [(0, "Inicio", "inicio"), (1, "Lo atorado", "atorado"), (2, "Cómo se coloca", "proceso"), (3, "Proyectos", "proyectos"), (9, "Qué hacemos", "servicios"), (10, "Precios", "precios"), (11, "Tu pieza", "pieza")]

H = ['''<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gassier: software a la medida en Puebla</title>
<meta name="description" content="Diseñamos, construimos y mantenemos el sistema que tu empresa necesita. Software a la medida en Puebla desde 2019.">
<link rel="icon" href="/brand.svg">
<script>if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !navigator.connection?.saveData && window.WebGL2RenderingContext) document.documentElement.classList.add("cine");</script>
</head>
<body>
<a class="skip" href="#atorado">Saltar al contenido</a>
<canvas id="stage" aria-hidden="true"></canvas>
<canvas id="trail" aria-hidden="true"></canvas>
<a class="brand" href="#inicio"><img src="/brand.svg" alt="" width="30" height="30">Gassier</a>
<a class="talk" href="#pieza">Hablemos</a>''']
H.append('<nav class="rail" aria-label="Capítulos">' + "".join(f'<a href="#{a}" data-from="{i}"><span>{t}</span></a>' for i, t, a in rail) + '</nav>\n<main>')

H.append('''<section id="inicio" data-state="0" style="--len:200">
 <div class="pin">
  <h1 class="sr">El software se adapta a tu operación. Software a la medida en Puebla.</h1>
  <p class="hint">Desliza y coloca la última pieza</p>
  <p class="plate intro">Diseñamos, construimos y mantenemos el sistema que tu empresa necesita.</p>
 </div>
</section>''')

H.append('<section id="atorado" data-state="1" style="--len:360">\n <div class="pin">\n  <h2 class="shout">¿Qué tienes<br>atorado?</h2>\n  <ul class="beats">' +
    "".join(f'<li><p class="big">{a}</p><p class="fix">{b}</p></li>' for a, b in problems) + '</ul>\n </div>\n</section>')

H.append('<section id="proceso" data-state="2" style="--len:520">\n <div class="pin">\n  <h2 class="corner">Se coloca pieza por pieza</h2>\n  <ol class="beats steps">' +
    "".join(f'<li><p class="huge">{n}</p><p class="note">{d}</p></li>' for n, d in steps) + '</ol>\n </div>\n</section>')

for i, (n, k, d, st, link) in enumerate(projects):
    head = '<span id="proyectos"></span>' if i == 0 else ""
    H.append(f'<section data-state="{3+i}" style="--len:180" aria-label="{n}">{head}\n <div class="pin">\n  <article class="plate project"><h2>{n}</h2><p class="kind">{k}</p><p>{d}</p>' +
        (f'<p class="stack">{st}</p>' if st else "") + (f'<a href="{link[0]}" {ext}>{link[1]}</a>' if link else "") + '</article>\n </div>\n</section>')

H.append('<section id="servicios" data-state="9" style="--len:440">\n <div class="pin">\n  <h2 class="corner">Qué hacemos</h2>\n  <ul class="beats list">' +
    "".join(f'<li><h3>{t}</h3><p>{d}</p></li>' for t, d in services) + '</ul>\n </div>\n</section>')

H.append('<section id="precios" data-state="10" style="--len:240">\n <div class="pin">\n  <div class="board"><h2>Precios «desde»</h2><ul>' +
    "".join(f'<li><a href="{wa("Hola, me interesa el paquete " + n + ".")}" {ext}><span class="name">{n}</span><span class="cost">${v:,}</span><span class="what">{l}</span></a></li>' for n, v, l in prices) +
    '</ul><p>Pesos mexicanos, pago único. Lo confirmamos en una llamada corta.</p></div>\n </div>\n</section>')

H.append(f'''<section id="pieza" data-state="11" style="--len:170">
 <div class="pin">
  <form class="plate brief" id="brief" action="https://api.whatsapp.com/send" target="_blank" novalidate>
   <h2>Falta tu pieza</h2>
   <p>Píntala con el cursor, ponle tu nombre y colócala en el muro.</p>
   <input type="hidden" name="phone" value="522226325668">
   <label for="f-name">Tu nombre o el de tu negocio</label>
   <input id="f-name" autocomplete="organization" maxlength="22">
   <label for="f-problem">¿Qué está atorado?</label>
   <textarea id="f-problem" name="text" rows="3" placeholder="Los pedidos llegan por WhatsApp y alguien los pasa a Excel."></textarea>
   <p class="error" id="error" role="alert"></p>
   <div class="row"><button type="submit">Colocar mi pieza y abrir WhatsApp</button><button type="button" id="wipe">Borrar pintura</button></div>
   <p class="alt" role="status" id="status">Tú decides si envías el mensaje. También puedes <a href="{CAL}" {ext}>agendar 30 minutos</a> o escribir a <a href="mailto:{E}">{E}</a>.</p>
  </form>
  <p class="foot">© 2026 Gassier Consulting. Puebla, México. Más de 50 proyectos desde 2019.</p>
 </div>
</section>
</main>
<script type="module" src="/src/main.js"></script>
</body>
</html>''')
open("index.html", "w").write("\n".join(H))
