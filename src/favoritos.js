import { useSyncExternalStore } from "react";

const CLAVE = "nsbs-favoritos";
const oyentes = new Set();
let ids = leer();

function leer() {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const avisar = () => oyentes.forEach((f) => f());

addEventListener("storage", (e) => {
  if (e.key === CLAVE) { ids = leer(); avisar(); }
});

export function alternar(id) {
  ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  try { localStorage.setItem(CLAVE, JSON.stringify(ids)); } catch { /* queda solo en esta visita */ }
  avisar();
}

export const useFavoritos = () =>
  useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => ids);
