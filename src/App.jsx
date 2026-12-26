import { useEffect, useRef, useState } from "react";
import {
  shows, porId, actualizado, REPO, ANIOS, MESES, TIPOS, MEDIOS, ALCANCES, GRABACIONES,
  mayus, diaSemana, fechaLarga, buscar,
} from "./datos.js";
import { alternar, useFavoritos } from "./favoritos.js";

const VISTA = import.meta.env.MODE === "vista";
const nirvana = shows.filter((s) => s.nirvana);
const cuenta = (m) => shows.filter((s) => s.medio === m).length;

function useRuta() {
  const [ruta, setRuta] = useState(() => location.hash.slice(1));
  useEffect(() => {
    const f = () => setRuta(location.hash.slice(1));
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  return ruta || "inicio";
}

export default function App() {
  const ruta = useRuta();
  const seccion = ruta.split("-")[0];
  const show = seccion === "show" ? shows[porId.get(ruta.slice(5))] : null;
  const [, anio, mes] = ruta.match(/^(?:cronologia|videos)-(\d{4})(?:-(\d\d))?$/) ?? [];
  const primera = useRef(true);

  useEffect(() => {
    const nombre = show ? `${show.lugar}, ${show.fecha}` : { cronologia: "Cronología", videos: "Videos", favoritos: "Favoritos", acerca: "Acerca de" }[seccion];
    document.title = nombre ? `${nombre} | Nirvana Show by Show` : "Nirvana Show by Show";
  }, [ruta]);
  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    scrollTo(0, 0);
    document.getElementById("contenido")?.focus({ preventScroll: true });
  }, [seccion, show]);

  return (
    <>
      <Cabecera seccion={seccion} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        {show ? <Ficha key={show.id} show={show} />
          : seccion === "cronologia" || seccion === "videos"
            ? <Cronologia key={seccion} base={seccion} anio={anio ? +anio : null} mes={mes ? +mes : null} />
            : seccion === "favoritos" ? <Favoritos />
              : seccion === "acerca" ? <Acerca />
                : ruta === "inicio" ? <Inicio /> : <NoEncontrado />}
      </main>
      <Pie />
    </>
  );
}

function Cabecera({ seccion }) {
  const n = useFavoritos().length;
  const enlaces = [["cronologia", "Cronología"], ["videos", "Videos"], ["favoritos", n ? `Favoritos (${n})` : "Favoritos"], ["acerca", "Acerca de"]];
  return (
    <header className="marco flex flex-wrap items-center justify-between gap-x-8 py-2">
      <a href="#inicio" className="angosta flex min-h-11 items-center text-2xl">Nirvana Show by Show</a>
      <nav aria-label="Principal" className="flex flex-wrap gap-x-6 max-sm:gap-x-4 max-sm:text-base">
        {enlaces.map(([r, t]) => (
          <a key={r} href={`#${r}`} aria-current={seccion === r ? "page" : undefined}
            className="flex min-h-11 items-center underline-offset-8 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-4">{t}</a>
        ))}
      </nav>
    </header>
  );
}

const CLASE = { youtube: "con-video", grabacion: "con-grabacion", nada: "sin-grabacion" };

const PARA_EMPEZAR = [
  ["1994-03-01-munchen", "El último concierto de la banda."],
  ["1991-10-31-seattle", "Halloween en casa, un mes después de Nevermind."],
  ["1992-08-30-reading", "Cabeza de cartel en el Reading Festival."],
  ["1993-11-18-new-york", "La sesión acústica para MTV."],
];

function Inicio() {
  const [activo, setActivo] = useState(null);
  return (
    <>
      <section className="marco pt-6 pb-14 md:pt-10">
        <div className="grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_22rem]">
          <h1 className="angosta text-[clamp(3.6rem,11.5vw,9.500rem)]">1987—1994<br />show por show</h1>
          <p className="max-w-[38ch] pb-2">
            Cada lomo es una presentación en vivo de Nirvana. Hay {nirvana.length} shows catalogados
            y {shows.length - nirvana.length} apariciones como invitados o en proyectos paralelos.
          </p>
        </div>

        <div className="mt-8 flex min-h-14 flex-wrap items-center gap-x-6 gap-y-2" >
          {activo ? (
            <p aria-hidden="true" className="etiqueta px-3 py-1.5"><strong>{activo.lugar}</strong>, {activo.ciudad}. {fechaLarga(activo)}.</p>
          ) : (
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-ceniza">
              {["youtube", "grabacion", "nada"].map((m) => (
                <li key={m} className="flex items-center gap-2"><i className={`${CLASE[m]} block h-6 w-2.5`} />{MEDIOS[m]}: {cuenta(m)}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-2 grid gap-3" onMouseLeave={() => setActivo(null)}>
          {ANIOS.map((a) => {
            const lista = shows.filter((s) => s.anio === a);
            return (
              <div key={a} className="repisa">
                <a href={`#cronologia-${a}`} aria-label={`${a}: ver ${lista.length} registros`} className="angosta flex min-h-11 items-end pb-1 text-4xl hover:underline max-sm:text-2xl">{a}</a>
                <div className="lomos" aria-hidden="true">
                  {lista.map((s) => (
                    <a key={s.id} href={`#show-${s.id}`} tabIndex={-1} onMouseEnter={() => setActivo(s)}
                      className={`lomo ${activo === s ? "activo" : ""}`}><i className={CLASE[s.medio]} /></a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="etiqueta py-14">
        <div className="marco grid gap-x-12 gap-y-6 md:grid-cols-[18rem_minmax(0,1fr)]">
          <h2 className="angosta text-5xl">Cuatro cintas para empezar</h2>
          <ul className="border-t-2">
            {PARA_EMPEZAR.map(([id, texto]) => {
              const s = shows[porId.get(id)];
              return (
                <li key={id} className="border-b-2">
                  <a href={`#show-${id}`} className="group grid gap-x-6 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <span><strong className="angosta block text-3xl group-hover:underline">{s.lugar}</strong>{s.ciudad}, {fechaLarga(s)}</span>
                    <span className="self-end sm:text-right">{texto}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}

function Cronologia({ base, anio, mes }) {
  const [q, setQ] = useState("");
  const [medio, setMedio] = useState("todos");
  const soloVideos = base === "videos";
  const universo = soloVideos ? shows.filter((s) => s.medio === "youtube") : shows;
  const encontrados = buscar(universo, q).filter((s) => medio === "todos" || s.medio === medio);
  const delAnio = anio ? encontrados.filter((s) => s.anio === anio) : encontrados;
  const lista = mes ? delAnio.filter((s) => s.mes === mes) : delAnio;
  const mesesDelAnio = anio ? MESES.map((_, i) => i + 1).filter((m) => universo.some((s) => s.anio === anio && s.mes === m)) : [];
  const pestana = "flex min-h-11 items-center px-3 hover:underline aria-[current=true]:bg-etiqueta aria-[current=true]:text-black";

  return (
    <div className="marco pt-6 pb-16">
      <h1 className="angosta text-[clamp(3rem,8vw,6rem)]">{soloVideos ? "Videos" : "Cronología"}</h1>
      {soloVideos && <p className="mt-3 max-w-[62ch] text-ceniza">Shows con al menos una publicación de YouTube enlazada. Algunas traen solo audio o una canción.</p>}

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <label className="grid flex-[1_1_18rem] gap-1">Buscar por ciudad, lugar o fecha
          <input id="buscar" type="search" className="campo" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        </label>
        {!soloVideos && (
          <label className="grid flex-[0_1_22rem] gap-1">Grabación
            <select id="medio" className="campo w-full" value={medio} onChange={(e) => setMedio(e.target.value)}>
              <option value="todos">Todas las presentaciones</option>
              {Object.entries(MEDIOS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
            </select>
          </label>
        )}
      </div>

      <nav aria-label="Años" className="mt-5 flex flex-wrap">
        <a href={`#${base}`} aria-current={!anio} className={pestana}>Todos</a>
        {ANIOS.map((a) => <a key={a} href={`#${base}-${a}`} aria-current={anio === a} className={pestana}>{a}</a>)}
      </nav>
      {anio && (
        <nav aria-label={`Meses de ${anio}`} className="flex flex-wrap border-t border-caja">
          <a href={`#${base}-${anio}`} aria-current={!mes} className={pestana}>Todo el año</a>
          {mesesDelAnio.map((m) => (
            <a key={m} href={`#${base}-${anio}-${String(m).padStart(2, "0")}`} aria-current={mes === m} className={pestana}>{mayus(MESES[m - 1])}</a>
          ))}
        </nav>
      )}

      <p role="status" className="mt-6 text-ceniza">{lista.length === 1 ? "1 registro" : `${lista.length} registros`}</p>
      {lista.length ? <Lista lista={lista} /> : (
        <div className="mt-6">
          <p>Ningún registro coincide con estos filtros.</p>
          <a href={`#${base}`} className="boton mt-4" onClick={() => { setQ(""); setMedio("todos"); }}>Quitar filtros</a>
        </div>
      )}
    </div>
  );
}

function Lista({ lista }) {
  const grupos = [];
  for (const s of lista) {
    const clave = `${s.anio}-${s.mes}`;
    if (grupos.at(-1)?.clave !== clave) grupos.push({ clave, s, items: [] });
    grupos.at(-1).items.push(s);
  }
  return grupos.map(({ clave, s, items }) => (
    <section key={clave} className="mt-10 grid gap-x-8 md:grid-cols-[13rem_minmax(0,1fr)]">
      <h2 className="angosta pb-3 text-3xl md:sticky md:top-4 md:self-start">{s.mes ? `${mayus(MESES[s.mes - 1])} ${s.anio}` : `${s.anio}, mes desconocido`}</h2>
      <ul className="border-t border-gris">{items.map((x) => <Fila key={x.id} s={x} />)}</ul>
    </section>
  ));
}

function Fila({ s }) {
  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-caja sm:grid-cols-[4rem_minmax(0,1fr)_15rem_auto]">
      <span className="angosta text-4xl">{s.dia ?? "¿?"}</span>
      <a href={`#show-${s.id}`} className="group py-3">
        <strong className="block text-lg leading-tight font-semibold group-hover:underline">{s.lugar}</strong>
        <span className="text-ceniza">{s.ciudad}, {s.nombrePais}{TIPOS[s.tipo] ? `. ${TIPOS[s.tipo]}` : ""}</span>
      </a>
      <span className="flex items-center gap-2 text-[0.9375rem] leading-tight text-ceniza max-sm:col-start-2 max-sm:row-start-2 max-sm:pb-3">
        <i className={`${CLASE[s.medio]} block h-6 w-2 flex-none`} />
        {s.medio === "youtube" ? (s.videos.length === 1 ? "1 publicación en YouTube" : `${s.videos.length} publicaciones en YouTube`)
          : s.medio === "grabacion" ? "Grabación conocida" : "Sin grabación conocida"}
      </span>
      <Guardar s={s} corto />
    </li>
  );
}

function Guardar({ s, corto }) {
  const puesto = useFavoritos().includes(s.id);
  const texto = puesto ? "Quitar de favoritos" : "Guardar en favoritos";
  if (corto) return (
    <button type="button" aria-pressed={puesto} aria-label={`${texto}: ${s.lugar}, ${fechaLarga(s)}`} title={texto} onClick={() => alternar(s.id)} className="grid size-11 place-items-center">
      <Marca llena={puesto} />
    </button>
  );
  return <button type="button" aria-pressed={puesto} onClick={() => alternar(s.id)} className="boton gap-2"><Marca llena={puesto} />{texto}</button>;
}
const Marca = ({ llena }) => (
  <svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true"><path d="M1.500 1.500h13v16.500L8 13.500 1.500 18z" fill={llena ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" /></svg>
);

let api;
const cargarYouTube = () => (api ??= new Promise((listo, falla) => {
  if (window.YT?.Player) return listo(window.YT);
  window.onYouTubeIframeAPIReady = () => listo(window.YT);
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  s.onerror = () => { api = null; falla(); };
  document.head.append(s);
}));

function Marco({ video, alFallar }) {
  const caja = useRef(null);
  useEffect(() => {
    let reproductor, vigente = true;
    const hueco = document.createElement("div");
    caja.current.append(hueco);
    cargarYouTube().then((YT) => {
      if (!vigente) return;
      reproductor = new YT.Player(hueco, {
        width: "100%", height: "100%", videoId: video.yt, host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
        events: {
          onReady: (e) => { e.target.getIframe().title = video.titulo; e.target.playVideo(); },
          onError: () => vigente && alFallar(video.yt),
        },
      });
    }).catch(() => vigente && alFallar(video.yt));
    return () => { vigente = false; try { reproductor?.destroy(); } catch { /* ya no existe */ } caja.current?.replaceChildren(); };
  }, [video.yt]);
  return <div ref={caja} className="size-full" />;
}

const NOMBRES = { "4K": "4K", remasterizado: "remasterizado", consola: "sonido de consola" };
const detalle = (v) => [
  v.completo ? "Show completo" : ALCANCES[v.alcance], v.medio === "audio" && "solo audio", ...v.calidad.map((c) => NOMBRES[c]),
].filter(Boolean).join(", ");
const enlaceYT = (v) => `https://www.youtube.com/watch?v=${v.yt}`;

function Reproductor({ video, andando, alPulsar, alFallar, aviso, mejor }) {
  const url = enlaceYT(video);
  const fuera = video.donde === "solo_en_youtube";
  return (
    <div>
      <div className="aspect-video w-full bg-caja">
        {fuera ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="group grid size-full place-content-center justify-items-center gap-4 p-4">
            <Casete />
            <span className="text-lg font-semibold group-hover:underline">Ver en YouTube</span>
          </a>
        ) : andando && VISTA ? (
          <div className="grid size-full place-content-center justify-items-center gap-4 p-6 text-center">
            <p className="max-w-[42ch]">Aquí irá el reproductor de YouTube. Esta vista previa no permite cargarlo.</p>
            <a className="boton" href={url} target="_blank" rel="noopener noreferrer">Ver en YouTube</a>
          </div>
        ) : andando ? <Marco key={video.yt} video={video} alFallar={alFallar} /> : (
          <button type="button" onClick={alPulsar} className="group grid size-full place-content-center justify-items-center gap-4 p-4">
            <Casete />
            <span className="text-lg font-semibold group-hover:underline">Reproducir video</span>
          </button>
        )}
      </div>
      {aviso && <p role="status" className="mt-3">{aviso}</p>}
      <p className="mt-3 font-semibold [overflow-wrap:anywhere]">{video.titulo}</p>
      <p className="text-ceniza">
        {detalle(video)}. {fuera ? "Esta versión solo se puede ver en YouTube." : <>Si no carga, <a className="enlace text-etiqueta" href={url} target="_blank" rel="noopener noreferrer">ábrela en YouTube</a>.</>}
      </p>
      {video.notas && <p className="text-ceniza">{video.notas}.</p>}
      {mejor && (
        <p className="mt-4 border border-gris p-4">
          Hay una versión de mejor calidad que solo se ve en YouTube: <a className="enlace" href={enlaceYT(mejor)} target="_blank" rel="noopener noreferrer">{mejor.titulo}</a> ({detalle(mejor).toLowerCase().replace("4k", "4K")}).
        </p>
      )}
    </div>
  );
}

const Casete = () => (
  <svg viewBox="0 0 240 132" className="w-[min(15rem,50vw)]" aria-hidden="true">
    <path fill="#000" d="M0 0h240v132H0z" /><path fill="#e8e3d5" d="M72 14h96v72H72z" />
    <g fill="#1f1e1b" stroke="#6d6a61" strokeWidth="2"><path d="M12 22h48v56H12zM180 22h48v56h-48z" /></g>
    <g fill="#e8e3d5"><circle cx="36" cy="50" r="15" /><circle cx="204" cy="50" r="15" /></g>
    <g fill="#000"><circle cx="36" cy="50" r="7" /><circle cx="204" cy="50" r="7" /><path d="m109 34 30 16-30 16z" /></g>
    <path stroke="#6d6a61" strokeWidth="2" d="M12 104h216M12 112h216M12 120h216" />
  </svg>
);

function Ficha({ show: s }) {
  const [fallidos, setFallidos] = useState([]);
  const [andando, setAndando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const ordenados = s.videos.filter((v) => v.donde !== "no_disponible").map((v) => (fallidos.includes(v.yt) ? { ...v, donde: "solo_en_youtube" } : v));
  const [yt, setYt] = useState(s.destacado ?? ordenados[0]?.yt);
  const video = ordenados.find((v) => v.yt === yt) ?? ordenados[0];
  const mejor = ordenados[0]?.donde === "solo_en_youtube" && video && ordenados[0].yt !== video.yt && video.completo ? ordenados[0] : null;
  const elegir = (v) => { setMensaje(""); setYt(v.yt); setAndando(true); document.getElementById("contenido").scrollIntoView(); };
  const alFallar = (malo) => {
    const fuera = [...fallidos, malo];
    setFallidos(fuera);
    const quedan = ordenados.filter((v) => v.donde !== "solo_en_youtube" && !fuera.includes(v.yt));
    const otro = quedan.find((v) => v.completo) ?? (video.completo ? null : quedan[0]);
    if (otro) { setMensaje("Esa versión no se puede ver fuera de YouTube. Cargamos la siguiente."); setYt(otro.yt); }
    else { setMensaje("Ninguna versión completa se puede ver aquí. Ábrela en YouTube."); setYt(ordenados[0].yt); setAndando(false); }
  };
  const i = porId.get(s.id);
  const aviso = `${REPO}/issues/new?title=${encodeURIComponent(`Corrección: ${s.fecha}, ${s.lugar}`)}`;
  const semana = diaSemana(s);

  return (
    <article>
      <header className="etiqueta mt-2 py-8 md:py-10">
        <div className="marco">
          <p className="text-xl font-semibold">{semana ? `${mayus(semana)} ` : ""}{fechaLarga(s)}</p>
          <h1 className="angosta mt-3 text-[clamp(2.75rem,8vw,6.500rem)]">{s.lugar}</h1>
          <p className="mt-3 text-xl">{s.ciudad}, {s.nombrePais}{TIPOS[s.tipo] ? `. ${TIPOS[s.tipo]}` : ""}{s.notas ? `. ${s.notas}` : ""}</p>
          <div className="mt-5"><Guardar s={s} /></div>
        </div>
      </header>

      <div className="marco grid gap-x-12 gap-y-12 py-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid content-start gap-10">
          {video ? <Reproductor video={video} andando={andando} alPulsar={() => setAndando(true)} alFallar={alFallar} aviso={mensaje} mejor={mejor} /> : (
            <div className="border border-gris p-6">
              <h2 className="text-xl font-semibold">Aún no hay un video enlazado</h2>
              <p className="mt-2 max-w-[60ch] text-ceniza">
                {s.grabaciones.length ? "Existen grabaciones conocidas de este show, pero todavía no encontramos una publicación en YouTube." : "Tampoco hay grabaciones conocidas en las fuentes consultadas."}
              </p>
              <a className="boton mt-4" href={aviso} target="_blank" rel="noopener noreferrer">Avisar de una grabación</a>
            </div>
          )}
          {s.setlist && (
            <section>
              <h2 className="angosta text-3xl">Setlist</h2>
              <p className="mt-2 max-w-[62ch] text-ceniza">{s.setlist.basis === "manuscrito" ? "Según la lista que Dave Grohl escribió para el show." : `Según la edición oficial ${s.setlist.release}. El show pudo incluir algo más.`}{s.setlist.note ? ` ${s.setlist.note}.` : ""}</p>
              <ol className="mt-3 list-decimal gap-x-10 pl-8 text-lg marker:text-ceniza sm:columns-2">
                {s.setlist.songs.map((c, n) => <li key={n} className="break-inside-avoid py-1">{c}</li>)}
              </ol>
            </section>
          )}
          {ordenados.length > 1 && (
            <section>
              <h2 className="angosta text-3xl">Otras publicaciones de este show</h2>
              <ul className="mt-3 border-t border-gris">
                {ordenados.filter((v) => v.yt !== video.yt).map((v) => (
                  <li key={v.yt} className="border-b border-caja">
                    {(() => {
                      const contenido = <>
                        <span className="block font-semibold [overflow-wrap:anywhere] group-hover:underline">{v.titulo}</span>
                        <span className="text-ceniza">{detalle(v)}{v.donde === "solo_en_youtube" ? ". Se abre en YouTube" : ""}</span>
                      </>;
                      return v.donde === "solo_en_youtube"
                        ? <a className="group block py-3" href={enlaceYT(v)} target="_blank" rel="noopener noreferrer">{contenido}</a>
                        : <button type="button" className="group w-full py-3 text-left" onClick={() => elegir(v)}>{contenido}</button>;
                    })()}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="grid content-start gap-8">
          <section>
            <h2 className="angosta text-3xl">Grabaciones conocidas</h2>
            {s.grabaciones.length ? (
              <dl className="mt-3 grid gap-3">
                {Object.entries(GRABACIONES).map(([t, nombre]) => {
                  const g = s.grabaciones.filter((r) => r.tipo === t);
                  return g.length > 0 && (
                    <div key={t}><dt className="font-semibold">{nombre}</dt><dd className="text-ceniza">{g.map((r) => r.etiqueta + (r.clip ? " (fragmento)" : "")).join(", ")}</dd></div>
                  );
                })}
              </dl>
            ) : <p className="mt-2 text-ceniza">Ninguna en las fuentes consultadas.</p>}
          </section>
          <section>
            <h2 className="angosta text-3xl">Qué tan seguro es</h2>
            <p className="mt-2">{s.confianza === "documentada" ? "Presentación documentada." : "Presentación probable: las fuentes no la dan por confirmada."}</p>
            {video && <p className="mt-2 text-ceniza">Videos sin verificar. La fecha y la calidad vienen de los títulos, y que estén completos se estima por su duración o su título.</p>}
            <p className="mt-2">{CONTRASTE[s.contraste.result]}{s.contraste.note ? ` ${s.contraste.note}.` : ""}</p>
            {s.respaldo && (
              <>
                <p className="mt-2">También lo respaldan:</p>
                <ul className="list-disc pl-5">{s.respaldo.map((r) => <li key={r.label}><a className="enlace" href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a></li>)}</ul>
              </>
            )}
            {!(s.setlist && s.formacion) && <p className="mt-2 text-ceniza">{s.setlist ? "Formación pendiente" : "Setlist y formación pendientes"} de investigar.</p>}
          </section>
          {s.formacion && (
            <section>
              <h2 className="angosta text-3xl">Formación</h2>
              <ul className="mt-2">{s.formacion.map((f) => <li key={f}>{f}</li>)}</ul>
            </section>
          )}
          <section>
            <h2 className="angosta text-3xl">Fuentes</h2>
            <ul className="mt-2">
              {[...new Set([...s.fuentes, ...(s.setlist?.sources ?? [])])].map((f) => <li key={f}><a className="enlace [overflow-wrap:anywhere]" href={f} target="_blank" rel="noopener noreferrer">{f.replace(/^https?:\/\/(www\.)?/, "")}</a></li>)}
            </ul>
            <a className="boton mt-5" href={aviso} target="_blank" rel="noopener noreferrer">Corregir esta ficha</a>
          </section>
        </aside>
      </div>

      <nav aria-label="Shows vecinos" className="marco grid gap-4 border-t border-gris py-6 sm:grid-cols-2">
        {shows[i - 1] ? <Vecino s={shows[i - 1]} t="Anterior" /> : <span />}
        {shows[i + 1] && <Vecino s={shows[i + 1]} t="Siguiente" derecha />}
      </nav>
    </article>
  );
}

const CONTRASTE = {
  coincide: "La fecha y el lugar coinciden en LiveNIRVANA y Wikipedia.",
  difiere: "Las fuentes no coinciden. Aquí usamos los datos de LiveNIRVANA.",
  no_aparece: "Wikipedia no la incluye en su lista. Por ahora solo consta en LiveNIRVANA.",
};

const Vecino = ({ s, t, derecha }) => (
  <a href={`#show-${s.id}`} className={`group block py-2 ${derecha ? "sm:text-right" : ""}`}>
    <span className="text-ceniza">{t}: {fechaLarga(s)}</span>
    <strong className="angosta block text-2xl group-hover:underline">{s.lugar}, {s.ciudad}</strong>
  </a>
);

function Favoritos() {
  const ids = useFavoritos();
  const lista = shows.filter((s) => ids.includes(s.id));
  return (
    <div className="marco pt-6 pb-16">
      <h1 className="angosta text-[clamp(3rem,8vw,6rem)]">Favoritos</h1>
      <p className="mt-3 max-w-[62ch] text-ceniza">Se guardan solo en este navegador. Si borras sus datos, se pierden.</p>
      {lista.length ? <Lista lista={lista} /> : (
        <><p className="mt-8">Todavía no guardas ningún show. Usa el marcador que aparece junto a cada fecha.</p><a href="#cronologia" className="boton mt-4">Abrir la cronología</a></>
      )}
    </div>
  );
}

function Acerca() {
  const [a, m, d] = actualizado.split("-");
  return (
    <div className="marco pt-6 pb-16">
      <h1 className="angosta text-[clamp(3rem,8vw,6rem)]">Acerca de</h1>
      <div className="mt-8 grid max-w-[64ch] gap-8">
        <p className="text-xl">Nirvana Show by Show reúne en un solo lugar las presentaciones en vivo de Nirvana entre 1987 y 1994, con las grabaciones que se conocen y los videos que siguen en YouTube.</p>
        <section><h2 className="angosta text-3xl">Un proyecto de fans</h2><p className="mt-2">Es independiente, gratuito y no oficial. No tiene relación con la banda, sus integrantes, su sello ni sus herederos.</p></section>
        <section><h2 className="angosta text-3xl">Los videos</h2><p className="mt-2">Este sitio no aloja ni descarga videos. Todo se reproduce con el reproductor oficial de YouTube, desde el canal que lo publicó. YouTube solo se carga cuando presionas Reproducir. Si un video desaparece, la ficha queda.</p></section>
        <section><h2 className="angosta text-3xl">Qué está verificado</h2><p className="mt-2">Las fechas vienen de <a className="enlace" href="https://www.livenirvana.com/" target="_blank" rel="noopener noreferrer">LiveNIRVANA</a>. Las comparamos con la lista de Wikipedia: coinciden {shows.filter((s) => s.contraste.result === "coincide").length} de {shows.length}, y cada ficha explica las diferencias. Wikipedia puede haber tomado datos de LiveNIRVANA, así que la coincidencia ayuda, pero no prueba la fecha. Además, {shows.filter((s) => s.respaldo).length} fichas tienen respaldo de discos oficiales o de piezas conservadas en museos. De ahí salen también los setlists. Los videos se enlazaron por su título y falta mirarlos uno a uno. Lo que no sabemos aparece como desconocido o pendiente.</p></section>
        <section><h2 className="angosta text-3xl">Correcciones</h2><p className="mt-2">Cada ficha tiene un botón para corregirla. Los avisos llegan a <a className="enlace" href={`${REPO}/issues`} target="_blank" rel="noopener noreferrer">GitHub</a> y requieren una cuenta gratuita.</p></section>
        <p className="text-ceniza">Catálogo actualizado el {+d} de {MESES[m - 1]} de {a}.</p>
      </div>
    </div>
  );
}

const NoEncontrado = () => (
  <div className="marco pt-6 pb-16"><h1 className="angosta text-6xl">Esta página no existe</h1><p className="mt-4">Puede que la dirección esté incompleta.</p><a href="#cronologia" className="boton mt-4">Buscar en la cronología</a></div>
);

const Pie = () => (
  <footer className="border-t-4 border-caja">
    <div className="marco flex flex-wrap justify-between gap-x-8 gap-y-2 py-8 text-ceniza">
      <p>Archivo de fans, independiente y no oficial.</p>
      <p><a className="enlace" href="https://www.instagram.com/nirvanashowbyshow/" target="_blank" rel="noopener noreferrer">Instagram</a>{" y "}<a className="enlace" href={REPO} target="_blank" rel="noopener noreferrer">GitHub</a></p>
    </div>
  </footer>
);
