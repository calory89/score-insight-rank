# RealHunt: 1.099 casas nuevas y verificación (27-dic-2026)

- 1.099 casas nuevas en 32 países. Total publicado: 4.451.
- 26 quitadas: 23 ya no están a la venta y 3 necesitan reforma. Dos de las 23 (Dc4LcqwjPZX y DcafB5FFW8n, boliga.dk) se dedujeron porque no salen en el listado completo de boligsiden; no se vio su propia página.
- Sin verificar porque la web pide control humano o solo existe el post: 67 (24 Redfin, 34 solo Instagram, 9 de otras webs).
- Las 1.099 llevan `ai_checked = true`: la ficha dice que las revisó la IA y todavía no una persona. Se confirman en /hunt/admin.

## Límite de Cloudflare Pages: 20.000 archivos por proyecto
- `realhunt-top` se construye desde `public/`: llegó a 20.728 y dejó de desplegar. 3.618 fotos de casas ya no publicadas pasaron a `archive/finds/` y se borraron 855 tarjetas viejas. `scripts/og_cards.py` borra las tarjetas viejas cada día y avisa a partir de 19.500.
- `scripts/make_thumbs.py` borra al publicar las copias pequeñas de casas que ya no están. Las casas nuevas tienen copia pequeña solo de la primera foto; las demás cargan la original.
- La próxima tanda grande necesitará guardar las copias fuera de Pages (R2 o Supabase).

## Importar en lote
- Función `realhunt-candidates` (action import) llamada desde SQL con `net.http_post`, de 14 a 20 casas cada 9 s.
- Las fotos de Coldwell Banker llegan como octet-stream y la función las rechaza: pasarlas por `https://wsrv.nl/?url=...&output=jpg`.
