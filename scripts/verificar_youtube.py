#!/usr/bin/env python3
"""Comprueba los videos de YouTube del catálogo. Solo usa la biblioteca estándar.

Uso:  YOUTUBE_API_KEY=... python scripts/verificar_youtube.py
Lee data/nirvana_catalogo.json (no lo modifica) y escribe en salida/:
  verificacion_youtube.json   resultado por video
  videos_por_revisar.csv      solo los que tienen alguna alerta
"""
import argparse
import csv
import datetime as dt
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = os.environ.get("YOUTUBE_API_BASE", "https://www.googleapis.com/youtube/v3")
LOTE = 50  # máximo de IDs por consulta
MIN_COMPLETO = 20 * 60  # un "completo" más corto que esto se marca para revisar
TIPOS_BREVES = {"tv", "in_store", "guest"}


def segundos(iso):
    m = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", iso or "")
    if not m:
        return None
    d, h, mi, s = (int(x or 0) for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + s


def pedir(ids, clave, intentos=4):
    q = urllib.parse.urlencode(
        {"part": "snippet,contentDetails,status", "id": ",".join(ids), "maxResults": LOTE}
    )
    # La clave viaja en una cabecera para que no aparezca en URLs ni registros.
    req = urllib.request.Request(f"{API}/videos?{q}", headers={"X-goog-api-key": clave})
    for n in range(intentos):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                datos = json.load(r)
            if not isinstance(datos.get("items"), list):
                raise SystemExit("Respuesta inesperada de la API: falta 'items'.")
            return {v["id"]: v for v in datos["items"]}
        except urllib.error.HTTPError as e:
            if e.code >= 500 and n < intentos - 1:
                time.sleep(2**n)
                continue
            try:
                motivo = json.load(e)["error"]["message"]
            except Exception:
                motivo = "sin detalle"
            raise SystemExit(f"La API respondió {e.code}: {motivo.replace(clave, '***')}")
        except (urllib.error.URLError, TimeoutError) as e:
            if n < intentos - 1:
                time.sleep(2**n)
                continue
            raise SystemExit(f"No se pudo conectar con la API: {e}")


def evaluar(pub, evento, v, ahora, pais):
    r = {
        "youtube_id": pub["youtube_id"],
        "url": pub["url"],
        "event_id": pub.get("event_id"),
        "last_checked": ahora,
        "availability": "no_disponible",
        "embeddable": None,
        "alertas": [],
    }
    if v is None:
        # La API omite por igual los eliminados y los privados.
        r["alertas"].append("eliminado_o_privado")
        return r
    sn, cd, st = v.get("snippet", {}), v.get("contentDetails", {}), v.get("status", {})
    dur = segundos(cd.get("duration"))
    reg = cd.get("regionRestriction", {})
    bloqueado = pais in reg.get("blocked", []) or ("allowed" in reg and pais not in reg["allowed"])
    edad = cd.get("contentRating", {}).get("ytRating") == "ytAgeRestricted"
    r.update(
        availability="no_procesado" if st.get("uploadStatus") not in (None, "processed") else "disponible",
        embeddable=st.get("embeddable"),
        privacy=st.get("privacyStatus"),
        title=sn.get("title"),
        channel=sn.get("channelTitle"),
        channel_id=sn.get("channelId"),
        upload_date=sn.get("publishedAt"),
        duration_seconds=dur,
        blocked_in=reg.get("blocked"),
        allowed_in=reg.get("allowed"),
        age_restricted=edad,
    )
    a = r["alertas"]
    if r["availability"] == "no_procesado":
        a.append("no_procesado")
    if st.get("embeddable") is False:
        a.append("no_insertable")
    if bloqueado:
        a.append(f"bloqueado_en_{pais}")
    if edad:
        a.append("restriccion_de_edad")
    tipo = (evento or {}).get("event_type")
    if pub.get("coverage_claim") == "completo_segun_titulo" and tipo not in TIPOS_BREVES:
        if dur is not None and dur < MIN_COMPLETO:
            a.append("dice_completo_pero_dura_poco")
    if not pub.get("event_id"):
        a.append("sin_evento_asignado")
    return r


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--catalogo", default="data/nirvana_catalogo.json")
    p.add_argument("--salida", default="salida")
    p.add_argument("--pais", default="CL", help="país para revisar bloqueos (ISO de 2 letras)")
    o = p.parse_args()
    clave = os.environ.get("YOUTUBE_API_KEY", "").strip()
    if not clave:
        raise SystemExit("Falta YOUTUBE_API_KEY. En GitHub: Settings > Secrets and variables > Actions.")

    cat = json.loads(Path(o.catalogo).read_text(encoding="utf-8"))
    eventos = {e["event_id"]: e for e in cat["events"]}
    pubs = list(cat["publications"])
    vistos = {x["youtube_id"] for x in pubs}
    for extra in cat.get("unassigned_publications", []) + cat.get("leads_to_check", []):
        if extra["youtube_id"] not in vistos:
            vistos.add(extra["youtube_id"])
            pubs.append({"youtube_id": extra["youtube_id"], "url": "https://www.youtube.com/watch?v=" + extra["youtube_id"]})

    encontrados, consultas = {}, 0
    for i in range(0, len(pubs), LOTE):
        encontrados.update(pedir([x["youtube_id"] for x in pubs[i : i + LOTE]], clave))
        consultas += 1
    if not encontrados:
        raise SystemExit("La API no devolvió ningún video. No se escribe nada: revisa la clave.")

    ahora = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    res = [evaluar(x, eventos.get(x.get("event_id")), encontrados.get(x["youtube_id"]), ahora, o.pais) for x in pubs]

    out = Path(o.salida)
    out.mkdir(parents=True, exist_ok=True)
    cuenta = {}
    for r in res:
        for a in r["alertas"]:
            cuenta[a] = cuenta.get(a, 0) + 1
    con_ev = {r["event_id"] for r in res if r["event_id"]}
    utiles = {r["event_id"] for r in res if r["event_id"] and r["availability"] == "disponible" and r["embeddable"]
              and not r["age_restricted"] and f"bloqueado_en_{o.pais}" not in r["alertas"]}
    resumen = {
        "checked_at": ahora, "country": o.pais, "videos": len(res), "api_calls": consultas,
        "disponibles": sum(r["availability"] == "disponible" for r in res),
        "alertas": dict(sorted(cuenta.items())),
        "eventos_con_candidato": len(con_ev), "eventos_con_video_insertable": len(utiles),
        "eventos_sin_video_insertable": sorted(con_ev - utiles),
    }
    (out / "verificacion_youtube.json").write_text(
        json.dumps({"summary": resumen, "videos": res}, ensure_ascii=False, indent=1), encoding="utf-8")
    with open(out / "videos_por_revisar.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["evento", "url", "alertas", "duracion_min", "canal", "titulo"])
        for r in res:
            if r["alertas"]:
                d = r.get("duration_seconds")
                # El apóstrofo evita que una planilla interprete el texto como fórmula.
                seguro = [("'" + t if t and t[0] in "=+-@" else t) for t in (r.get("channel") or "", r.get("title") or "")]
                w.writerow([r["event_id"] or "", r["url"], " ".join(r["alertas"]), "" if d is None else round(d / 60, 1), *seguro])

    lineas = ["## Comprobación de YouTube", "",
              f"- Videos revisados: {len(res)} ({consultas} consultas a la API)",
              f"- Disponibles: {resumen['disponibles']}",
              f"- Eventos con al menos un video insertable en {o.pais}: {len(utiles)} de {len(con_ev)}"]
    lineas += [f"- {k}: {v}" for k, v in resumen["alertas"].items()]
    texto = "\n".join(lineas) + "\n"
    print(texto)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(texto)


if __name__ == "__main__":
    sys.exit(main())
