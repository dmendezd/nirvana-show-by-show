# Nirvana Show by Show

*An independent chronological archive of Nirvana live performances, 1987–1994.*

Catálogo en revisión de las presentaciones de Nirvana. Es un proyecto de fans, no oficial y sin relación con la banda ni sus representantes.

Instagram: [@nirvanashowbyshow](https://www.instagram.com/nirvanashowbyshow/)

- `data/nirvana_catalogo.json`: eventos, grabaciones, sesiones de radio y videos candidatos.
- `scripts/verificar_youtube.py`: comprueba los videos con la API de YouTube.
- `.github/workflows/verificar-youtube.yml`: ejecuta la comprobación cada lunes o a pedido.

## Puesta en marcha

1. Crea en GitHub un repositorio **público** llamado `nirvana-show-by-show` y sube estos archivos con la misma estructura.
2. En [Google Cloud Console](https://console.cloud.google.com/), crea un proyecto sin asociar una cuenta de facturación.
3. Activa **YouTube Data API v3** en ese proyecto y crea una **clave de API**.
4. Edita la clave y restríngela a YouTube Data API v3.
5. En GitHub, abre **Settings > Secrets and variables > Actions** y crea el secreto `YOUTUBE_API_KEY` con la clave. No la escribas en ningún archivo.
6. En **Actions > Verificar YouTube**, pulsa **Run workflow**.
7. Al terminar, descarga `verificacion-youtube` desde la página de la ejecución.

## Alertas

| Alerta | Significado |
|---|---|
| `eliminado_o_privado` | La API no lo devuelve |
| `no_procesado` | La subida falló, fue rechazada o no ha terminado |
| `no_insertable` | El canal no permite reproducirlo en otros sitios |
| `bloqueado_en_CL` | No se puede ver en Chile |
| `restriccion_de_edad` | No se reproduce fuera de YouTube |
| `dice_completo_pero_dura_poco` | Se anuncia completo y dura menos de 20 minutos |
| `sin_evento_asignado` | Falta saber a qué fecha corresponde |

Un video sin alertas existe y se puede insertar. Que el concierto esté completo y bien fechado se confirma viéndolo.

El script no modifica el catálogo. Los resultados se borran a los 28 días porque YouTube limita a 30 la conservación de sus datos.

## Sitio web

Hecho con React, Vite y Tailwind. Lee `data/nirvana_catalogo.json` al compilar, así que cada cambio en ese archivo actualiza el sitio.

```
npm install
npm run dev      # versión local
npm run build    # genera dist/
```

`.github/workflows/publicar.yml` publica el sitio en GitHub Pages. Requiere elegir "GitHub Actions" como origen en Settings > Pages. No usa claves ni servicios pagados.
