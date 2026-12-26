import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const ARCHIVO = "data/nirvana_catalogo.json";

// Deja en el sitio solo los campos que se muestran.
function catalogo() {
  const id = "\0catalogo";
  return {
    name: "catalogo",
    resolveId: (s) => (s === "virtual:catalogo" ? id : null),
    load(s) {
      if (s !== id) return null;
      this.addWatchFile(ARCHIVO);
      const c = JSON.parse(readFileSync(ARCHIVO, "utf8"));
      const grabaciones = {};
      const videos = {};
      for (const r of c.recordings)
        (grabaciones[r.event_id] ??= []).push({ etiqueta: r.label, tipo: r.recording_type, clip: r.is_clip, video: r.has_video });
      for (const p of c.publications)
        (videos[p.event_id] ??= []).push({ yt: p.youtube_id, titulo: p.title, alcance: p.coverage_claim, medio: p.media_claim, notas: p.notes, orden: p.priority, calidad: p.quality, completo: p.complete_estimate, donde: p.playback });
      for (const l of Object.values(videos)) l.sort((a, b) => a.orden - b.orden);
      const shows = c.events.map((e) => ({
        id: e.event_id.replace("nsbs-", ""),
        fecha: e.date, anio: e.year, mes: e.month, dia: e.day,
        lugar: e.venue, ciudad: e.city, pais: e.country,
        tipo: e.event_type, nirvana: e.counts_as_nirvana_show, confianza: e.confidence_level,
        notas: e.notes, fuentes: e.historical_sources, destacado: e.featured_youtube_id,
        contraste: e.cross_check, setlist: e.setlist, formacion: e.band_members, respaldo: e.evidence,
        grabaciones: grabaciones[e.event_id] ?? [],
        videos: videos[e.event_id] ?? [],
      }));
      return `export const actualizado=${JSON.stringify(c.research_date)};export default JSON.parse(${JSON.stringify(JSON.stringify(shows))});`;
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [catalogo(), react(), tailwindcss()],
  build: mode === "vista" ? { outDir: "vista", assetsInlineLimit: 1e7, modulePreload: false } : {},
}));
