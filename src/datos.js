import shows, { actualizado } from "virtual:catalogo";

export { shows, actualizado };
export const REPO = "https://github.com/dmendezd/nirvana-show-by-show";
export const ANIOS = [1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994];
export const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const mayus = (t) => t[0].toUpperCase() + t.slice(1);

const paises = new Intl.DisplayNames(["es"], { type: "region" });
export const porId = new Map(shows.map((s, i) => [s.id, i]));

for (const s of shows) {
  s.nombrePais = paises.of(s.pais);
  s.medio = s.videos.length ? "youtube" : s.grabaciones.length ? "grabacion" : "nada";
}

export const diaSemana = (s) => (s.dia ? DIAS[new Date(Date.UTC(s.anio, s.mes - 1, s.dia)).getUTCDay()] : null);

export function fechaLarga(s) {
  if (s.dia) return `${s.dia} de ${MESES[s.mes - 1]} de ${s.anio}`;
  if (s.mes) return `${mayus(MESES[s.mes - 1])} de ${s.anio}, día desconocido`;
  return `${s.anio}, fecha desconocida`;
}

export const TIPOS = {
  festival: "Festival", tv: "Televisión", party: "Fiesta", in_store: "En una tienda",
  guest: "Como invitados", side_project: "Proyecto paralelo",
};
export const MEDIOS = {
  youtube: "En YouTube",
  grabacion: "Grabación conocida, sin video enlazado",
  nada: "Sin grabación conocida",
};
export const ALCANCES = {
  completo_segun_titulo: "Completo, según su título", parcial: "Parcial", una_cancion: "Una canción",
  ensayo: "Ensayo o prueba", sin_determinar: "Duración del show sin revisar",
};
export const GRABACIONES = {
  PRO: "Filmación o emisión profesional", SBD: "Audio de consola", AMT: "Video de aficionado", AUD: "Audio desde el público",
};

const limpio = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
for (const s of shows) {
  const [a, m, d] = [s.anio, s.mes, s.dia];
  s.indice = limpio([
    s.fecha, s.lugar, s.ciudad, s.nombrePais, s.notas, TIPOS[s.tipo], s.mes && MESES[m - 1],
    d && `${d}/${m}/${a} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${a}`,
  ].filter(Boolean).join(" "));
}
export function buscar(lista, q) {
  const palabras = limpio(q).split(/\s+/).filter((p) => p && p !== "de");
  return lista.filter((s) => palabras.every((p) => s.indice.includes(p)));
}
