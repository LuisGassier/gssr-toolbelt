import Director from "@/components/Director";
import DomeMenu from "@/components/DomeMenu";
import Brief from "@/components/Brief";
import { CALENDLY_URL, EMAIL, frozen, packageBands, projects, services, steps } from "@/lib/content";

const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

export default function Page() {
  return (
    <>
      <a className="skip" href="#contenido">Saltar al contenido</a>

      <header className="masthead">
        <a className="brand" href="#noche">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path d="M32 5 50 15.8 40.28 21.63 32 16.66 18.41 24.81 8.7 18.98Z M7 21.7 17 27.7V38.34L30.4 46.38V58.04L7 44Z M33.6 46.38 47 38.34H32V28.84H57V44L33.6 58.04Z" />
          </svg>
          <span>Gassier <small>Consulting</small></span>
        </a>
        <div className="masthead-end">
          <DomeMenu />
          <a className="btn btn-lamp btn-small" href="#alba"><span>Cuéntanos<span className="wide"> tu proyecto</span></span></a>
        </div>
      </header>

      <Director />

      <main id="contenido">
        <section className="act hero" id="noche" data-act="0" aria-labelledby="h-noche">
          <div className="stage">
            <div className="copy">
              <h1 id="h-noche">
                El software se adapta a tu operación.
                <span>No tu operación al software.</span>
              </h1>
              <p className="lead">Somos una software factory en Puebla. Diseñamos, construimos y mantenemos el sistema que tu empresa necesita.</p>
              <div className="actions">
                <a className="btn btn-lamp" href="#alba">Cuéntanos tu proyecto</a>
                <a className="btn btn-ice" href="#adentro">Ver proyectos</a>
              </div>
              <p className="facts">Desde 2019, más de 50 proyectos entregados y más de un millón de registros procesados en producción.</p>
            </div>
          </div>
        </section>

        <section className="act frozen" id="congelado" data-act="1" aria-labelledby="h-congelado">
          <div className="stage">
            <div className="copy">
              <h2 id="h-congelado">¿Qué tienes congelado?</h2>
              <ol className="swap">
                {frozen.map((f, i) => (
                  <li key={f.symptom} data-i={i} className={i === 0 ? "on" : undefined}>
                    <p className="symptom">{f.symptom}</p>
                    <p className="outcome">{f.outcome}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="act build" id="construccion" data-act="2" aria-labelledby="h-construccion">
          <div className="stage">
            <div className="copy">
              <h2 id="h-construccion">Un iglú se levanta desde adentro, con cada bloque cortado para encajar.</h2>
              <p className="lead">Así construimos software: por piezas, a tu medida y contigo mirando.</p>
              <ol className="steps">
                {steps.map((s, i) => (
                  <li key={s.name} data-i={i} className={i === 0 ? "on" : undefined}>
                    <strong>{s.name}</strong>
                    <span>{s.note}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="act inside" id="adentro" data-act="3" aria-labelledby="h-adentro">
          <div className="stage">
            <div className="copy">
              <h2 id="h-adentro">Adentro está lo que ya construimos</h2>
              <ul className="swap projects">
                {projects.map((p, i) => (
                  <li key={p.name} data-i={i} className={i === 0 ? "on" : undefined}>
                    <article style={{ "--accent": p.accent } as React.CSSProperties}>
                      <h3>{p.name}</h3>
                      <p className="kind">{p.kind}</p>
                      <p>{p.summary}</p>
                      {p.stack && <p className="stack">{p.stack}</p>}
                      {p.link && <a href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a>}
                    </article>
                  </li>
                ))}
              </ul>
              <div className="picker" role="group" aria-label="Ir a un proyecto">
                {projects.map((p, i) => (
                  <button key={p.name} type="button" data-project={i} aria-label={p.name} aria-current={i === 0}>
                    <span />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="act services surface-snow" id="capacidades" data-act="4" aria-labelledby="h-capacidades">
          <div className="wrap">
            <h2 id="h-capacidades">Lo que podemos levantar contigo</h2>
            <div className="list">
              {services.map((s) => (
                <details key={s.title} name="servicio">
                  <summary>
                    <span className="title">{s.title}</span>
                    <span className="sign">{s.sign}</span>
                    <i aria-hidden="true" />
                  </summary>
                  <p>{s.description}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="act packs surface-night" id="paquetes" data-act="5" aria-labelledby="h-paquetes">
          <div className="stage">
            <div className="track">
              <div className="intro">
                <h2 id="h-paquetes">Empieza con un bloque</h2>
                <p>Paquetes de alcance definido, en pesos mexicanos y pago único. El precio es «desde»: lo confirmamos contigo en una llamada corta.</p>
              </div>
              {packageBands.map((band) => (
                <div className="band" key={band.title}>
                  <h3>{band.title}</h3>
                  <ul>
                    {band.items.map((item) => (
                      <li key={item.name}>
                        <h4>{item.name}</h4>
                        <p className="price"><small>desde</small> {mxn.format(item.price)}</p>
                        <p>{item.line}</p>
                        <a href={`https://api.whatsapp.com/send?phone=522226325668&text=${encodeURIComponent(`Hola, me interesa el paquete ${item.name}.`)}`} target="_blank" rel="noreferrer">
                          Preguntar<span className="sr"> por {item.name}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="act dawn" id="alba" data-act="6" aria-labelledby="h-alba">
          <div className="stage">
            <div className="copy">
              <h2 id="h-alba">Falta una pieza: tu proyecto.</h2>
              <p className="lead">Cuéntanos qué está atorado, con tus palabras. No necesitas saber de tecnología.</p>
              <Brief />
              <p className="alt">
                También puedes <a href={CALENDLY_URL} target="_blank" rel="noreferrer">agendar 30 minutos</a> o escribir a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
              </p>
            </div>
            <footer>
              <p>© 2026 Gassier Consulting. Puebla, México.</p>
              <a href="#noche">Volver a la noche</a>
            </footer>
          </div>
        </section>
      </main>
    </>
  );
}
