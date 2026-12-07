# RealHunt: 1.000 mejoras (7-dic-2026)

Pedido de Carlos: «haz e implementa 1000 mejoras, diseño, funcionalidades, etc.». Lista por áreas; cada fila lleva su estado (pendiente, hecho con fecha y commit, o no hecho con motivo). Se implementa por tandas, de más a menos impacto.

## A. Velocidad y peso (1-50)

| # | Mejora | Estado |
|---|---|---|
| 1 | Textos largos de las fichas en un archivo aparte que solo cargan las páginas de casa (snapshot -39%) | hecho 7-dic, en vivo (snapshot 664 a 540 KB Brotli; textos completos 218 KB aparte, solo cuando hacen falta) |
| 2 | Comprobación tras publicar por muestreo (700 URL + casas nuevas) para no pasar de tiempo | hecho 7-dic (muestreo 700 URL + casas de 3 días) |
| 3 | Margen de tiempo del job de publicación de 30 a 50 min | hecho 7-dic |
| 4 | Fotos: muestreo de 600 en la comprobación tras publicar | hecho 7-dic |
| 5 | Quitar el id (uuid) del snapshot público y usar el slug como clave | pendiente |
| 6 | Lat/lng redondeadas a 5 decimales en el snapshot | pendiente |
| 7 | Fechas del snapshot en formato corto (día) cuando no hace falta la hora | pendiente |
| 8 | Riesgos (ruido, inundación) solo en el archivo de detalle | pendiente |
| 9 | Lugares cercanos (nearby) solo en el archivo de detalle | pendiente |
| 10 | Comprimir mejor la lista de fotos (prefijo común) | pendiente |
| 11 | Mapa: archivo propio con solo slug, coordenadas, precio y nota | pendiente |
| 12 | Mapa: pines agrupados (clusters) por debajo de cierto zoom | pendiente |
| 13 | Mapa: cargar teselas solo cuando el mapa es visible | pendiente |
| 14 | Portada: precargar solo la primera foto grande | pendiente |
| 15 | Fichas: imágenes con srcset 480/800/1280 | pendiente |
| 16 | Fichas: decoding=async y fetchpriority en la foto principal | pendiente |
| 17 | Páginas de lista: paginar a 24 casas con «ver más» | pendiente |
| 18 | Quitar fuentes web no usadas | pendiente |
| 19 | CSS crítico por tipo de página | pendiente |
| 20 | Diferir analítica hasta la primera interacción | pendiente |
| 21 | Service worker: caché de fotos vistas | pendiente |
| 22 | Service worker: modo sin conexión para casas guardadas | pendiente |
| 23 | Prefetch de la ficha al pasar el dedo/ratón por la tarjeta | pendiente |
| 24 | Medir LCP/CLS reales de visitantes (web-vitals) en el gtag existente | pendiente |
| 25 | Presupuesto de peso por tipo de página en cada PR | pendiente |
| 26 | Comprobar que ninguna foto pase de 300 KB | pendiente |
| 27 | Convertir las fotos que quedan en JPG a WebP | pendiente |
| 28 | AVIF para navegadores que lo aceptan | pendiente |
| 29 | Reducir el JS de /map (mapLogic 117 KB gz) | pendiente |
| 30 | Recharts solo en páginas con gráficos | pendiente |
| 31 | Iconos: solo los usados (tree shaking real) | pendiente |
| 32 | Revisar dependencias muertas en package.json | pendiente |
| 33 | HTML de listas: menos de 100 KB sin comprimir | pendiente |
| 34 | Bundles de idiomas: comprimir mejor | pendiente |
| 35 | Cache-Control largo para fotos (nombres nunca cambian de contenido) | pendiente |
| 36 | Early Hints para la foto principal de la ficha | pendiente |
| 37 | Quitar renders dobles en la portada (React StrictMode fuera de producción) | pendiente |
| 38 | Memoizar ordenaciones del feed por filtros | pendiente |
| 39 | Web worker para filtrar 1.650 casas en móviles lentos | pendiente |
| 40 | Snapshot incremental: solo cambios desde la última visita | pendiente |
| 41 | Página de casa sin esperar al snapshot (datos en el HTML) | pendiente |
| 42 | Skeletons con el tamaño exacto para evitar saltos | pendiente |
| 43 | Fuente del sistema en móviles lentos (save-data) | pendiente |
| 44 | Respetar prefers-reduced-motion en todas las animaciones | hecho 7-dic (también el desplazamiento animado: instantáneo si el sistema pide menos movimiento) |
| 45 | Comprobar tiempo de respuesta del worker (TTFB) cada día | pendiente |
| 46 | Alerta si el build tarda más de 10 min | pendiente |
| 47 | Alerta si la publicación queda sin confirmar 2 días seguidos | pendiente |
| 48 | Medir peso de la página /es igual que la inglesa | pendiente |
| 49 | Quitar CSS de componentes que ya no existen | pendiente |
| 50 | Informe semanal de velocidad en /seo-report | pendiente |

## B. Diseño visual (51-100)

| # | Mejora | Estado |
|---|---|---|
| 51 | Tarjeta de casa: precio por m² visible | ya existía (tarjeta: €/m²) |
| 52 | Tarjeta: nota en círculo con color según tramo (90+, 80+, resto) | pendiente |
| 53 | Tarjeta: país con bandera emoji | no hecho: las banderas emoji no se ven en Windows (salen dos letras); se queda el nombre del país |
| 54 | Tarjeta: chips de 3 datos clave (m², dormitorios, parcela) | pendiente |
| 55 | Tarjeta: marca «nueva» las primeras 72 h | ya existía («New today» 36 h) |
| 56 | Tarjeta: marca «bajada de precio» con cantidad | ya existía («Price dropped») |
| 57 | Ficha: galería a pantalla completa con deslizar | ya existía (Lightbox (Community.tsx)) |
| 58 | Ficha: contador de fotos sobre la foto principal | ya existía (contador de fotos (round05/06.css)) |
| 59 | Ficha: barra fija inferior en móvil con precio y «ver anuncio» | ya existía (StickyMobileCTA) |
| 60 | Ficha: bloque «por qué es buena» con viñetas cortas | pendiente |
| 61 | Ficha: nota desglosada en barras por dimensión | ya existía (ShareScoreCard / top.tsx) |
| 62 | Ficha: mapa pequeño estático en vez de interactivo al cargar | ya existía (mapa diferido con whenVisible) |
| 63 | Ficha: costes de compra en una tabla clara | ya existía (costes de compra (moresheet, /buying-costs)) |
| 64 | Portada: titular más directo («Casas buenas y baratas, revisadas a mano») | pendiente |
| 65 | Portada: tres pasos de cómo funciona | ya existía (homesections.tsx) |
| 66 | Portada: fila de países con número de casas | ya existía (homesections/round07) |
| 67 | Portada: casas de la semana en carrusel | pendiente |
| 68 | Modo oscuro completo y revisado | ya existía (modo oscuro (ds.css)) |
| 69 | Tipografía: escala única para títulos | pendiente |
| 70 | Espaciado: rejilla de 8 px en todo el sitio | pendiente |
| 71 | Botones: un solo estilo primario y uno secundario | pendiente |
| 72 | Colores: contraste AA en todos los textos | pendiente |
| 73 | Estados vacíos con ilustración y sugerencia | ya existía (estados vacíos (round10.tsx, v6.tsx)) |
| 74 | Página 404 con buscador y casas populares | ya existía (NotFound.tsx) |
| 75 | Pie de página más corto en móvil | pendiente |
| 76 | Cabecera: buscador siempre visible en escritorio | pendiente |
| 77 | Iconos de categorías (pueblo, playa, campo, ciudad) | ya existía (iconos por categoría (v6.tsx)) |
| 78 | Fotos con proporción fija 4:3 en tarjetas | pendiente |
| 79 | Esquinas y sombras coherentes en tarjetas y modales | pendiente |
| 80 | Animación suave al guardar una casa | hecho 7-dic (animación del corazón al guardar, sin movimiento si se pide reducirlo) |
| 81 | Página de país: cabecera con foto típica del país (propia) | pendiente |
| 82 | Página de país: datos clave (precio medio, nº casas, coste compra) | ya existía (countries.tsx (mediana)) |
| 83 | Página de comparación: tabla con columnas fijas | ya existía (comparador con columnas fijas (ds.css)) |
| 84 | Mapa: pin con precio corto (45k) | ya existía (pines con precio (homesmap.tsx)) |
| 85 | Mapa: tarjeta inferior al tocar un pin | pendiente |
| 86 | Formularios con etiquetas visibles y ayuda | pendiente |
| 87 | Mensajes de error en lenguaje claro | pendiente |
| 88 | Avisos (toasts) que no tapan botones | pendiente |
| 89 | Banner de cookies más pequeño | ya existía (banner de cookies) |
| 90 | Indicador de idioma claro (EN/ES) | ya existía (selector de idioma (moresheet)) |
| 91 | Logotipo en SVG optimizado | pendiente |
| 92 | Favicon y icono de app para iPhone/Android | ya existía (apple-touch-icon y manifest) |
| 93 | Imagen para compartir (OG) por página de país | pendiente |
| 94 | Diseño de impresión para la ficha | ya existía (@media print) |
| 95 | Tablas responsivas en móvil (scroll horizontal con sombra) | ya existía (overflow-x en tablas) |
| 96 | Badges de verificación («fotos revisadas a mano») | hecho 7-dic («Revisada por una persona el <fecha>» en la ficha) |
| 97 | Línea de tiempo de precio en la ficha | ya existía (historial de precio (n10/HomeExtras)) |
| 98 | Microcopias revisadas para que no suenen a IA | pendiente |
| 99 | Página «Sobre nosotros» con historia real del fundador (pendiente de datos de Carlos) | pendiente |
| 100 | Guía de estilo interna en docs/brand | pendiente |

## C. Búsqueda y filtros (101-150)

| # | Mejora | Estado |
|---|---|---|
| 101 | Buscador con autocompletado de países, regiones y pueblos | ya existía (autocompletado (findui/smartsearch)) |
| 102 | Filtro por precio por m² | ya existía (€/m² en búsqueda (smartsearch)) |
| 103 | Filtro por nota mínima (80, 85, 90) | ya existía (min_score) |
| 104 | Filtro por tamaño de parcela | pendiente |
| 105 | Filtro «cerca del mar» por distancia real | ya existía (filtro mar por km) |
| 106 | Filtro «cerca de aeropuerto» por km | ya existía (filtro aeropuerto por km) |
| 107 | Filtro «listo para entrar a vivir» | ya existía (smartsearch «move-in») |
| 108 | Filtro «para reformar» | ya existía (smartsearch «renovation») |
| 109 | Filtro por año de construcción | no hecho: el año de construcción no consta en los datos de casi ninguna casa (el comparador lo enseña cuando lo hay) |
| 110 | Filtro por tipo (casa, villa, granja, adosada, piso) | ya existía (filtro ptype) |
| 111 | Filtro «sin comunidad» | ya existía (filtro de cuota de comunidad) |
| 112 | Filtro por número de baños | no hecho: solo la mitad de las casas trae el número de baños; el filtro escondería las demás |
| 113 | Filtro «con garaje» | ya existía (garaje (smartsearch, dims)) |
| 114 | Filtro «con chimenea/estufa de leña» | ya existía (chimenea/estufa (smartsearch)) |
| 115 | Filtro por clima (temperatura media) | ya existía (clima (placeplus)) |
| 116 | Filtro por coste total de compra (precio + impuestos) | ya existía (precio total (homecards, compareLogic)) |
| 117 | Filtro «puede comprar un extranjero» según pasaporte | ya existía (/can-i-buy) |
| 118 | Orden por precio por m² | ya existía (orden ppsqm) |
| 119 | Orden por nota | ya existía (orden por nota) |
| 120 | Orden por más nuevas | ya existía (orden «más nuevas») |
| 121 | Orden por mayor bajada de precio | ya existía (orden por bajada de precio) |
| 122 | Filtros visibles como chips quitables | ya existía (chips de filtros) |
| 123 | Guardar búsqueda con alerta por email | ya existía («Email me new homes» guarda la búsqueda con aviso por email) |
| 124 | Contador de resultados en vivo al cambiar filtros | ya existía (contador de resultados) |
| 125 | URL compartible con los filtros | ya existía (filtros en la URL) |
| 126 | Búsqueda por texto en los textos completos | ya existía (la búsqueda mira también el texto de cada casa) |
| 127 | Sinónimos en español (finca, cortijo, masía) | ya existía (sinónimos (smartsearch)) |
| 128 | Sinónimos en danés y polaco para nombres de tipos | pendiente |
| 129 | Corregir faltas en la búsqueda (Dinamarca/Dinamrca) | ya existía (búsqueda tolerante (smartsearch)) |
| 130 | Búsqueda por presupuesto en otras monedas | ya existía (monedas (smartsearch)) |
| 131 | Búsqueda por región en el mapa (dibujar zona) | pendiente |
| 132 | «Casas parecidas» en cada ficha | ya existía (casas parecidas (community_similar)) |
| 133 | «Más baratas en esta región» | pendiente |
| 134 | Historial de búsquedas recientes | ya existía (búsquedas recientes (findui)) |
| 135 | Sugerencias cuando no hay resultados | ya existía (aviso «ninguna casa con estos filtros» con botón para quitarlos) |
| 136 | Búsqueda por voz en móvil | en parte 7-dic (botón hecho, pero la cabecera Permissions-Policy de la web bloquea el micrófono; para activarlo hay que cambiar microphone=() por microphone=(self) en el worker) |
| 137 | Atajos de teclado (/, j, k) | hecho 7-dic (j/k pasan de casa en casa en la lista; / ya existía) |
| 138 | Filtro por idioma del anuncio original | pendiente |
| 139 | Filtro por agencia o particular | no hecho: los datos no dicen si vende una agencia o un particular |
| 140 | Filtro «fotos de interior» | pendiente |
| 141 | Filtro por distancia a ciudad grande | pendiente |
| 142 | Filtro por conexión a internet (fibra) cuando conste | pendiente |
| 143 | Filtro por estado del anuncio confirmado en 30 días | ya existía (confirmado en 30 días (fresh)) |
| 144 | Búsqueda «primera línea de playa» | ya existía («beachfront» y «seafront» en la búsqueda) |
| 145 | Búsqueda «pueblo con servicios» (colegio, tienda) | pendiente |
| 146 | Búsqueda por tiempo en coche a un aeropuerto | pendiente |
| 147 | Resultados agrupados por país | en parte (número de casas por país en los filtros; la lista no se agrupa) |
| 148 | Mostrar el rango de precios del resultado | ya existía (rango de precios (smartsearch)) |
| 149 | Exportar resultados a CSV | ya existía (CSV (compareSaved)) |
| 150 | Comparar hasta 4 casas desde los resultados | ya existía (comparador) |

## D. Ficha de casa (151-200)

| # | Mejora | Estado |
|---|---|---|
| 151 | Datos clave arriba: precio, m², parcela, dormitorios, baños, año | en parte 7-dic (parcela añadida cuando el anuncio la da; año no, no lo tenemos en todas) |
| 152 | Precio en la moneda del visitante (EUR, USD, DKK, GBP) | ya existía (monedas) |
| 153 | Coste total estimado de compra por país | pendiente |
| 154 | Cuota mensual de hipoteca orientativa | ya existía (hipoteca) |
| 155 | Distancia al aeropuerto con nombre | ya existía (aeropuerto) |
| 156 | Distancia a la playa/lago más cercano | ya existía (mar/lago (sea_km)) |
| 157 | Distancia a supermercado y colegio cuando conste | pendiente |
| 158 | Riesgo de inundación y ruido explicado | ya existía (riesgos (risks.tsx)) |
| 159 | Clima de la zona (medias) | ya existía (clima (placeplus)) |
| 160 | «Qué falta saber» (datos no confirmados) | ya existía («qué falta saber» (n10 unknowns)) |
| 161 | Fecha de la última comprobación del anuncio | ya existía (fecha de comprobación (src_ok_at)) |
| 162 | Aviso claro si el anuncio puede haber desaparecido | ya existía (aviso anuncio desaparecido (n9)) |
| 163 | Botón «sigue disponible?» que envía aviso | ya existía («¿sigue disponible?») |
| 164 | Historial de precio | ya existía (historial de precio) |
| 165 | Notas privadas del usuario | ya existía (notas privadas, property_notes) |
| 166 | Compartir por WhatsApp/email con imagen | ya existía (WhatsApp (shareRow)) |
| 167 | Descargar ficha en PDF | ya existía (PDF/imprimir) |
| 168 | Preguntas frecuentes de la casa | ya existía (FAQPage (homeArticle)) |
| 169 | Explicación de cada dimensión de la nota | ya existía (explicación de dimensiones (dims.ts)) |
| 170 | Comparar con la media del país | ya existía (vs país (sqmLogic, ficha-b16)) |
| 171 | Comparar con la media de la región | ya existía (vs región (homeArticle)) |
| 172 | Fotos ordenadas: fachada primero | pendiente |
| 173 | Pie de foto por estancia cuando se sepa | pendiente |
| 174 | Plano si el anuncio lo trae | pendiente |
| 175 | Vídeo o tour 360 si el anuncio lo trae | ya existía (vídeo (api, Community)) |
| 176 | Mapa con la zona aproximada (privacidad) | ya existía (zona aproximada) |
| 177 | Enlace al anuncio original solo para usuarios registrados | ya existía (enlace al anuncio solo registrados) |
| 178 | Información del vendedor (agencia/particular) | ya existía (fuente/agencia) |
| 179 | Idioma original del anuncio | pendiente |
| 180 | Traducción del texto del anuncio | pendiente |
| 181 | Calculadora de reforma orientativa | no hecho: haría falta el coste de reforma por m² de cada país, de una fuente real |
| 182 | Impuesto anual estimado | ya existía (impuesto anual (tax_annual)) |
| 183 | Gastos de comunidad grandes y claros | ya existía (comunidad grande y clara (CostBadge)) |
| 184 | Seguro de hogar orientativo | ya existía (seguro) |
| 185 | Etiqueta energética cuando conste | en parte (casi ningún anuncio la da; la ficha la pone en «qué falta saber») |
| 186 | Año de tejado/ventanas cuando conste | pendiente |
| 187 | Tamaño de parcela con comparación visual (campos de fútbol) | hecho 7-dic (solo con la parcela que da el anuncio, nada estimado) |
| 188 | Puntos fuertes y débiles honestos | pendiente |
| 189 | «Por qué es barata» cuando lo sea | ya existía («por qué es barata» (why_cheap)) |
| 190 | Casas vendidas parecidas (precio real) | no hecho: no tenemos precios de venta reales, solo avisos de «vendida» |
| 191 | Enlaces a guía de compra del país | ya existía (enlaces a /guide) |
| 192 | Enlaces a costes del país | ya existía (enlaces a /costs) |
| 193 | Botón guardar visible | ya existía (botón guardar) |
| 194 | Botón alerta de bajada de precio | pendiente |
| 195 | Contador de personas que la han guardado | ya existía (guardados) |
| 196 | Etiqueta «revisada a mano» con fecha | hecho 7-dic (igual que 96, con fecha de aprobación) |
| 197 | Bloque de confianza: cómo comprobamos | ya existía (/how-we-check-homes) |
| 198 | Datos estructurados completos (Offer, Place, Residence) | ya existía (datos estructurados) |
| 199 | Versión .md para asistentes de IA | ya existía (/deal/<slug>.md) |
| 200 | Enlace «informar de un error» | ya existía («Report a problem») |

## E. SEO técnico (201-250)

| # | Mejora | Estado |
|---|---|---|
| 201 | Sitemap por país e idioma con lastmod real | ya existía (un sitemap por país y por idioma, con lastmod) |
| 202 | Sitemap de imágenes | ya existía (image:image en los sitemaps de casas) |
| 203 | hreflang completo en todas las páginas traducidas | ya existía (hreflang en, es y x-default en páginas y sitemaps) |
| 204 | Canonical correcto en filtros | ya existía (filtros con ?sort apuntan su canonical a la lista) |
| 205 | noindex en páginas finas | ya existía (noindex, follow en páginas con pocas casas) |
| 206 | Títulos únicos por página | pendiente |
| 207 | Descripciones únicas por página | pendiente |
| 208 | Datos estructurados ItemList en listas | ya existía (ItemList en listas de país) |
| 209 | BreadcrumbList en todas las páginas | ya existía (BreadcrumbList en fichas y listas) |
| 210 | FAQPage en guías y fichas | ya existía (FAQPage en las fichas) |
| 211 | Organization y WebSite con SearchAction | ya existía (Organization y WebSite con SearchAction) |
| 212 | Enlazado interno: país → región → pueblo → casa | ya existía (la ficha enlaza país, región y tramos de precio) |
| 213 | Enlaces a casas parecidas en cada ficha | ya existía (unos 20 enlaces a casas parecidas por ficha) |
| 214 | Páginas de pueblo cuando haya 3+ casas | pendiente |
| 215 | Páginas de región con texto propio | ya existía (/regions) |
| 216 | Páginas «casas baratas en X» por país | ya existía (/cheap-houses y /homes/<país>/cheap) |
| 217 | Páginas «casas con terreno en X» | ya existía (/homes/<país>/land) |
| 218 | Páginas «casas junto al mar en X» | ya existía (/homes/<país>/sea) |
| 219 | Páginas «casas para reformar en X» | ya existía (/homes/<país>/renovation) |
| 220 | Páginas por presupuesto (bajo 50k, 80k, 100k) | ya existía (/homes/<país>/under-50000 y demás tramos) |
| 221 | URLs limpias y estables | ya existía |
| 222 | Redirecciones 301 de slugs cambiados | ya existía (seo/polish.ts: 301 para slugs cambiados) |
| 223 | 410 para casas retiradas con enlace a parecidas | ya existía (seo/polish.ts: 410 para casas retiradas) |
| 224 | Páginas de casas vendidas con datos útiles | pendiente |
| 225 | IndexNow en cada publicación | ya existía (IndexNow) |
| 226 | Ping de sitemap a Bing | no hecho: Bing dejó de aceptar el ping de sitemaps; ya avisamos con IndexNow en cada publicación |
| 227 | Revisión mensual de Search Console | no hecho: necesita a Carlos (acceso a Search Console) |
| 228 | Corregir páginas «descubiertas no indexadas» | no hecho: necesita a Carlos (acceso a Search Console) |
| 229 | Reducir duplicados entre /can-i-buy | pendiente |
| 230 | Contenido único en páginas de país (no plantilla) | pendiente |
| 231 | Fecha visible de actualización en cada página | pendiente |
| 232 | Autor/editor visible en guías | pendiente |
| 233 | Política editorial enlazada | pendiente |
| 234 | Página /method enlazada desde cada nota | pendiente |
| 235 | Robots.txt revisado para bots de IA | ya existía (robots.txt abre todo lo público a buscadores y asistentes de IA) |
| 236 | llms.txt actualizado con cada publicación | ya existía (llms.txt) |
| 237 | llms-full.txt con las casas nuevas | ya existía (llms-full.txt) |
| 238 | Respuestas cortas en /answers para preguntas frecuentes | pendiente |
| 239 | Datos abiertos en JSON/CSV por país | ya existía (/data/countries/<país>.json, .md y .pdf, /data/homes.csv) |
| 240 | Feed RSS por país | hecho 7-dic (/feeds/<país>.xml para cada país con 3 casas o más, enlazado desde la página del país) |
| 241 | Feed de casas nuevas en JSON Feed | ya existía (/feed.json) |
| 242 | Open Graph por casa con imagen propia | ya existía (imagen Open Graph propia por casa) |
| 243 | Twitter cards | ya existía (twitter:card summary_large_image) |
| 244 | Comprobar enlaces rotos internos cada semana | ya existía (la comprobación tras cada publicación mira enlaces y páginas) |
| 245 | Comprobar enlaces externos (fuentes oficiales) cada mes | pendiente |
| 246 | Velocidad móvil como criterio (Core Web Vitals) | pendiente |
| 247 | Contenido en español completo bajo /es | pendiente |
| 248 | Títulos en de/fr/nl/pl/ru para todas las casas | ya existía (títulos de/fr/nl/pl/ru) |
| 249 | Revisión de calidad de traducciones por muestra | pendiente |
| 250 | Informe SEO semanal en /seo-report | ya existía (/seo-report) |

## F. Contenido y confianza (251-300)

| # | Mejora | Estado |
|---|---|---|
| 251 | Guía de compra por país revisada con fuentes oficiales | ya existía (/guide/<país>) |
| 252 | Costes de compra por país con ejemplo | ya existía (/buying-costs/<país>) |
| 253 | «¿Puedo comprar?» por pasaporte y país | ya existía (/can-i-buy) |
| 254 | Glosario de términos inmobiliarios | ya existía (/guide/glossary) |
| 255 | Artículos «cómo comprar una casa en Dinamarca siendo extranjero» | ya existía (/guide/denmark) |
| 256 | Artículos «casas por menos de 50.000 € en Europa» | pendiente |
| 257 | Estudio de precios por m² por país (datos propios) | ya existía (/research/prices) |
| 258 | Estudio de casas con terreno más baratas | pendiente |
| 259 | Ranking mensual de las 10 mejores casas | pendiente |
| 260 | Newsletter semanal con 5 casas | pendiente |
| 261 | Casos reales de compradores (cuando los haya) | pendiente |
| 262 | Página de prensa con datos citables | ya existía (/press) |
| 263 | Página «cómo comprobamos cada casa» | ya existía (/how-we-check-homes) |
| 264 | Página «qué rechazamos» | ya existía (/what-we-reject) |
| 265 | Página de correcciones | ya existía (/corrections) |
| 266 | Fuentes visibles en cada dato de país | ya existía (/sources y /sources/<portal>) |
| 267 | Avisos legales claros (no somos agentes) | pendiente |
| 268 | Explicar cómo ganamos dinero | ya existía (/how-we-make-money) |
| 269 | Política de privacidad clara | ya existía (/privacy) |
| 270 | Términos de uso claros | ya existía (/terms) |
| 271 | Bio del fundador con foto real (pendiente) | no hecho: necesita a Carlos (texto y foto reales) |
| 272 | Equipo y contacto real | no hecho: necesita a Carlos (quién sale y cómo contactar) |
| 273 | Preguntas frecuentes generales | pendiente |
| 274 | Vídeos cortos de casas (cuando haya) | pendiente |
| 275 | Contenido para redes (imágenes de casas) | pendiente |
| 276 | Blog en español | ya existía (/es/blog) |
| 277 | Blog en inglés | ya existía (/blog) |
| 278 | Guías de regiones (Jutlandia, Fionia, Kakheti) | ya existía (/regions y guías por país) |
| 279 | Guías de pueblos con casas | pendiente |
| 280 | Datos de clima por región | ya existía (/weather) |
| 281 | Datos de seguridad por país (fuentes oficiales) | pendiente |
| 282 | Datos de impuestos anuales por país | pendiente |
| 283 | Datos de internet por país | pendiente |
| 284 | Datos de sanidad por país | pendiente |
| 285 | Datos de visados por país | pendiente |
| 286 | Comparativas de países revisadas | pendiente |
| 287 | Calendario de subastas excluidas (explicar por qué) | pendiente |
| 288 | Explicación de riesgos de casas muy baratas | pendiente |
| 289 | Lista de comprobación antes de comprar | ya existía (lista de comprobación en la ficha) |
| 290 | Plantilla de preguntas al vendedor | ya existía (/guide/questions) |
| 291 | Directorio de abogados por país (cuando haya acuerdos) | no hecho: necesita a Carlos (acuerdos con abogados) |
| 292 | Directorio de inspectores | pendiente |
| 293 | Historias de pueblos | pendiente |
| 294 | Mejor época para comprar | pendiente |
| 295 | Precio por m² histórico por país | pendiente |
| 296 | Mapa de precios por región | ya existía (mapa de calor de precios) |
| 297 | Página de cada fuente/portal con su fiabilidad | ya existía (/sources/<portal>) |
| 298 | Página de cambios del sitio (changelog público) | ya existía (/research/data-changelog) |
| 299 | Señales de confianza en la portada (casas revisadas, países) | pendiente |
| 300 | Revisar todos los textos para quitar tono de IA | pendiente |

## G. Cuentas y funciones de usuario (301-350)

| # | Mejora | Estado |
|---|---|---|
| 301 | Guardar casas sin cuenta (en el navegador) y pasarlas a la cuenta al registrarse | ya existía (se guardan hasta 200 casas sin cuenta, en el navegador) |
| 302 | Listas con nombre (favoritas, visitar, descartadas) | pendiente |
| 303 | Notas privadas por casa | pendiente |
| 304 | Alertas por email de casas nuevas con filtros | ya existía (/alerts y alertas por país y presupuesto en la cuenta) |
| 305 | Alerta de bajada de precio por casa | en parte (/price-drops y filtro de bajadas; sin aviso por casa) |
| 306 | Resumen semanal personalizado | pendiente |
| 307 | Comparador guardado | ya existía (/compare-homes) |
| 308 | Compartir una lista con otra persona | ya existía (listas con enlace para compartir) |
| 309 | Historial de casas vistas | ya existía (vistas hace poco, en la cuenta) |
| 310 | Ocultar casas descartadas | pendiente |
| 311 | Perfil de comprador (presupuesto, países, pasaporte) | en parte (país y presupuesto en el perfil; sin pasaporte) |
| 312 | Recomendaciones según el perfil | pendiente |
| 313 | Inicio de sesión con enlace mágico | ya existía (enlace mágico al entrar) |
| 314 | Inicio con Google | ya existía (entrar con Google) |
| 315 | Borrar cuenta y datos en un clic | en parte (se pide por email desde la cuenta y se confirma por email) |
| 316 | Exportar mis datos | ya existía (Descargar mis datos en la cuenta) |
| 317 | Preferencias de idioma y moneda guardadas | pendiente |
| 318 | Notificaciones web opcionales | pendiente |
| 319 | Calculadora de presupuesto total guardada | pendiente |
| 320 | Lista de tareas de compra por casa | pendiente |
| 321 | Contactar con el anunciante desde la ficha (registrado) | no hecho: necesita a Carlos (acuerdos con los anunciantes) |
| 322 | Pedir más información (formulario a nuestro buzón) | pendiente |
| 323 | Pedir visita virtual | no hecho: necesita a Carlos (quién haría las visitas) |
| 324 | Valorar una casa (útil/no útil) | pendiente |
| 325 | Informar de anuncio vendido | pendiente |
| 326 | Proponer una casa (formulario de envío) | ya existía (/submit) |
| 327 | Estado de mis envíos | pendiente |
| 328 | Puntos por casas propuestas aprobadas | pendiente |
| 329 | Página de perfil del cazador | ya existía (/hunter/<nombre>) |
| 330 | Ranking de cazadores | ya existía (/leaderboard) |
| 331 | Insignias por aportaciones | pendiente |
| 332 | Comentarios moderados en casas | pendiente |
| 333 | Preguntas a la comunidad | pendiente |
| 334 | Seguir un país o región | pendiente |
| 335 | Resumen de novedades del país seguido | pendiente |
| 336 | Modo «solo 90+» | ya existía (filtro rápido por nota mínima) |
| 337 | Ocultar países que no interesan | pendiente |
| 338 | Recordatorio de casas guardadas que siguen disponibles | pendiente |
| 339 | Avisar si una casa guardada desaparece | pendiente |
| 340 | Dispositivo: sincronizar entre móvil y ordenador | pendiente |
| 341 | Accesibilidad: tamaño de letra ajustable | no hecho: el texto usa tamaños fijos en píxeles; el zoom del navegador (Ctrl +) lo hace mejor |
| 342 | Atajos para guardar desde la tarjeta | pendiente |
| 343 | Deshacer al descartar | pendiente |
| 344 | Vista de lista compacta | ya existía (vista compacta) |
| 345 | Vista de cuadrícula | pendiente |
| 346 | Vista de mapa con lista lateral | ya existía (/map con lista) |
| 347 | Orden personalizado guardado | pendiente |
| 348 | Búsqueda en lenguaje natural («casa con terreno cerca del mar bajo 60k») | ya existía (búsqueda escrita con tus palabras) |
| 349 | Asistente de búsqueda por chat con límites de coste | pendiente |
| 350 | Límite diario claro en la búsqueda con IA | pendiente |

## H. Datos y calidad (351-400)

| # | Mejora | Estado |
|---|---|---|
| 351 | Comprobación nocturna de anuncios vivos en más portales | pendiente |
| 352 | Marcar «sin confirmar» tras 30 días sin lectura | pendiente |
| 353 | Retirar automáticamente casas vendidas con dos lecturas | ya existía (comprobación de anuncios que marca los que desaparecen) |
| 354 | Detectar duplicados por foto (dHash) entre portales | hecho 7-dic (6.509 fotos comparadas; 7 casas estaban dos veces: la copia nueva vuelve a pendiente y su dirección lleva a la otra) |
| 355 | Detectar casas con fotos de IA o renders | ya existía (ai_flags y ai_checked en cada casa) |
| 356 | Detectar marcas de agua en fotos | en parte 7-dic (escaneo de las 10.944 fotos: unas 740 casas tienen un logo de portal o agencia en el mismo sitio de cada foto; lista para revisar a mano en docs/rounds/marcas-de-agua-7dic.md) |
| 357 | Detectar fotos sin interior | pendiente |
| 358 | Detectar subastas y cuotas por palabras en cada idioma | pendiente |
| 359 | Normalizar tipos de casa entre idiomas | pendiente |
| 360 | Normalizar m² (vivienda vs parcela) | pendiente |
| 361 | Avisar de m² imposibles (vivienda > parcela) | no hecho: revisado 7-dic, 9 casas tienen más m² que parcela y son de dos plantas; no es un error |
| 362 | Avisar de precios imposibles | hecho 7-dic (revisión: ningún precio por debajo de 3.000 € ni por encima de 3 M€) |
| 363 | Tipo de cambio diario de fuentes oficiales | pendiente |
| 364 | Guardar moneda original y precio original | pendiente |
| 365 | Revisar coordenadas fuera del país | hecho 7-dic (revisión: 14 casas lejos del centro de su país, todas en Canarias y Azores, correctas) |
| 366 | Geocodificar con nombre de pueblo y comprobar | pendiente |
| 367 | Distancias reales a costa y aeropuerto | pendiente |
| 368 | Datos de clima por coordenadas | pendiente |
| 369 | Riesgos por coordenadas (ruido, inundación) | pendiente |
| 370 | Fecha de construcción extraída del texto | pendiente |
| 371 | Etiqueta energética extraída del texto | pendiente |
| 372 | Detectar inquilinos en el texto | pendiente |
| 373 | Detectar «no apto para vivienda» | pendiente |
| 374 | Detectar terreno rústico/agrícola sin casa | pendiente |
| 375 | Copia de seguridad diaria de la tabla de casas | pendiente |
| 376 | Ensayo con ROLLBACK de cada cambio de datos | ya existía (regla fija: copia y ensayo con ROLLBACK antes de cada cambio de datos) |
| 377 | Informe diario de calidad por email | pendiente |
| 378 | Panel de calidad en /hunt/admin | pendiente |
| 379 | Cola de revisión de casas con dudas | pendiente |
| 380 | Historial de cambios por casa | pendiente |
| 381 | Registro de quién aprobó cada casa | pendiente |
| 382 | Revisión de traducciones automáticas al español | pendiente |
| 383 | Lista de frases mal traducidas y su arreglo | pendiente |
| 384 | Arreglo automático de «Pidiendo DKK» | hecho 7-dic (arreglo de «Pidiendo DKK» en las casas de Dinamarca) |
| 385 | Títulos con el tipo de casa correcto (test) | ya existía (test home-kind) |
| 386 | Lugares traducibles en los 5 idiomas (test) | pendiente |
| 387 | Países nuevos con nombre en todos los idiomas (test) | pendiente |
| 388 | Reglas de compra por país completas | pendiente |
| 389 | Fuentes con fecha de consulta | pendiente |
| 390 | Límites de casas por país para no romper percentiles | pendiente |
| 391 | Recalcular notas de forma controlada | pendiente |
| 392 | Explicar cambios de nota | pendiente |
| 393 | Detectar casas con precio cambiado | pendiente |
| 394 | Guardar fotos en almacenamiento propio | ya existía (copias propias en realhunt.co/finds) |
| 395 | Comprobar fotos rotas cada noche | pendiente |
| 396 | Miniaturas para todas las casas | ya existía (miniaturas en cada publicación) |
| 397 | Copias medianas para fotos grandes | pendiente |
| 398 | Datos de casas en JSONL abierto | ya existía (/data/homes.jsonl) |
| 399 | API pública de solo lectura documentada | ya existía (/openapi.json) |
| 400 | Límite de uso de la API | pendiente |

## I. Captación de casas (401-450)

| # | Mejora | Estado |
|---|---|---|
| 401 | Más portales legibles por país (lista de 181 revisada) | pendiente |
| 402 | Escáner de Boligsiden por regiones | ya existía (escáner de Boligsiden, claude-ops rh_dk_scan) |
| 403 | Escáner de Green-Acres por país | ya existía (escáner de Green-Acres, rh_ga_scan) |
| 404 | Escáner de Coldwell Banker por ciudad | pendiente |
| 405 | Escáner de myhome.ge (Georgia) | ya existía (escáner de myhome.ge, rh_ge_scan) |
| 406 | Escáner de olx.ba sin marcas de agua (fuente alternativa) | no hecho: probado 6-dic, las fotos de olx.ba llevan marca de agua |
| 407 | Escáner de Centris (Quebec) con su búsqueda propia | pendiente |
| 408 | Escáner de finn.no (Noruega) | pendiente |
| 409 | Escáner de infocasas (Perú, Paraguay, Bolivia) | en parte (infocasas probado en Perú; pocas casas llegan a 90) |
| 410 | Escáner de otodom con filtros de calidad | no hecho: probado 6-dic, las casas de Polonia salen por debajo de 90 |
| 411 | Estimador de nota antes de revisar (ahorra tiempo) | ya existía (estimador de nota antes de revisar) |
| 412 | Estimador con percentiles actualizados del día | pendiente |
| 413 | Hojas de contacto de fotos para revisión rápida | hecho 7-dic (scripts/contact_sheet.py: una hoja con todas las fotos numeradas por casa) |
| 414 | Plantilla de texto honesto por casa | pendiente |
| 415 | Traducciones de títulos automáticas revisadas | pendiente |
| 416 | Lugares nuevos añadidos solos a los paquetes de idioma | pendiente |
| 417 | Países nuevos añadidos solos a lang.ts y paquetes | pendiente |
| 418 | Detección de pueblos ya cubiertos | pendiente |
| 419 | Prioridad a pueblos y países sin casas | pendiente |
| 420 | Envíos de usuarios revisados en 48 h | pendiente |
| 421 | Búsqueda en vivo que publica casas 80+ | ya existía (búsqueda en vivo, función realhunt-live-search) |
| 422 | Revisión humana de las casas de la búsqueda en vivo | pendiente |
| 423 | Casas de particulares (más baratas) | no hecho: necesita a Carlos (fuentes y permiso de particulares) |
| 424 | Acuerdos con agencias para fotos sin marca de agua | no hecho: necesita a Carlos (acuerdos con agencias) |
| 425 | Formulario para agencias | ya existía (/for-agents) |
| 426 | Panel de agencias con estadísticas | no hecho: necesita a Carlos |
| 427 | Feed XML para agencias | no hecho: necesita a Carlos |
| 428 | Importación por CSV para agencias | no hecho: necesita a Carlos |
| 429 | Verificación de agencias | no hecho: necesita a Carlos |
| 430 | Etiqueta «agencia verificada» | no hecho: necesita a Carlos |
| 431 | Casas exclusivas de RealHunt | no hecho: necesita a Carlos |
| 432 | Casas off-market (con permiso) | no hecho: necesita a Carlos |
| 433 | Reglas claras de qué publicamos | ya existía (/what-we-reject y /how-we-check-homes) |
| 434 | Rechazo explicado a quien envía | pendiente |
| 435 | Cupo diario de revisión | pendiente |
| 436 | Calendario de tandas por país | pendiente |
| 437 | Objetivo semanal de casas nuevas | pendiente |
| 438 | Panel de casas pendientes por país | pendiente |
| 439 | Recordatorio de casas pendientes > 7 días | pendiente |
| 440 | Pasar a pendiente casas que bajan de 90 | ya existía (regla fija; las de 89 se pasan a pendiente, nunca se borran) |
| 441 | Volver a revisar casas pendientes cuando cambian los percentiles | pendiente |
| 442 | Retirar casas con fotos rotas | pendiente |
| 443 | Retirar casas sin confirmar 60 días | pendiente |
| 444 | Sustituir casas vendidas por parecidas | pendiente |
| 445 | Notificar a quien guardó una casa vendida | pendiente |
| 446 | Estadística de casas por fuente | pendiente |
| 447 | Estadística de casas por país y mes | pendiente |
| 448 | Coste por casa publicada | pendiente |
| 449 | Tiempo medio de revisión | pendiente |
| 450 | Calidad media por fuente | pendiente |

## J. Monetización y negocio (451-500)

| # | Mejora | Estado |
|---|---|---|
| 451 | Insider: Top 5 secreto semanal | ya existía (/insider) |
| 452 | Prueba gratuita de Insider | pendiente |
| 453 | Precio claro de Insider | ya existía (/pricing) |
| 454 | Pago con Stripe revisado | no hecho: necesita a Carlos (Stripe) |
| 455 | Páginas de planes con comparación | ya existía (/pricing) |
| 456 | Afiliación con abogados (con aviso) | no hecho: necesita a Carlos |
| 457 | Afiliación con hipotecas para extranjeros | no hecho: necesita a Carlos |
| 458 | Afiliación con mudanzas internacionales | no hecho: necesita a Carlos |
| 459 | Afiliación con seguros de hogar | no hecho: necesita a Carlos |
| 460 | Afiliación con cambio de divisas | no hecho: necesita a Carlos |
| 461 | Afiliación con inspección de casas | no hecho: necesita a Carlos |
| 462 | Informes de compra de pago por casa | no hecho: necesita a Carlos |
| 463 | Videollamada con experto por país | no hecho: necesita a Carlos |
| 464 | Paquete «compra acompañada» | no hecho: necesita a Carlos |
| 465 | Anuncios destacados para agencias (marcados) | no hecho: necesita a Carlos |
| 466 | Nunca escasez falsa ni rentabilidad prometida | ya existía (regla fija y /what-we-never-do) |
| 467 | Métricas de conversión por página | pendiente |
| 468 | Embudo de registro medido | pendiente |
| 469 | Pruebas A/B de titulares | pendiente |
| 470 | Pruebas A/B de tarjetas | pendiente |
| 471 | Email de bienvenida | pendiente |
| 472 | Email de casas guardadas sin ver | pendiente |
| 473 | Email de reactivación | pendiente |
| 474 | Programa de referidos | ya existía (código de invitación en la cuenta) |
| 475 | Código de descuento para referidos | pendiente |
| 476 | Página de inversores | no hecho: necesita a Carlos |
| 477 | Datos para prensa | ya existía (/press) |
| 478 | Kit de medios | pendiente |
| 479 | Patrocinio de guías por país (marcado) | no hecho: necesita a Carlos |
| 480 | Informe anual de precios | pendiente |
| 481 | Venta de datos agregados (sin datos personales) | no hecho: necesita a Carlos |
| 482 | API de pago para empresas | no hecho: necesita a Carlos |
| 483 | Widget embebible para blogs | ya existía (/embed) |
| 484 | Insignias para agencias | pendiente |
| 485 | Panel de ingresos interno | no hecho: necesita a Carlos |
| 486 | Previsión de ingresos | no hecho: necesita a Carlos |
| 487 | Coste de infraestructura mensual | pendiente |
| 488 | Alertas de gasto (no pasar de presupuesto) | pendiente |
| 489 | Facturación automática | no hecho: necesita a Carlos (Stripe) |
| 490 | Impuestos de ventas digitales | no hecho: necesita a Carlos |
| 491 | Soporte por email con plantillas | pendiente |
| 492 | Base de conocimiento | pendiente |
| 493 | Chat de soporte | pendiente |
| 494 | Encuestas de satisfacción | pendiente |
| 495 | NPS trimestral | pendiente |
| 496 | Testimonios reales | no hecho: necesita a Carlos (testimonios reales) |
| 497 | Casos de éxito | no hecho: necesita a Carlos |
| 498 | Programa de embajadores por país | no hecho: necesita a Carlos |
| 499 | Eventos/visitas organizadas a zonas | no hecho: necesita a Carlos |
| 500 | Tienda de guías en PDF | no hecho: necesita a Carlos |

## K. Accesibilidad e idiomas (501-550)

| # | Mejora | Estado |
|---|---|---|
| 501 | Navegación completa con teclado | ya existía (todo con teclado; j/k añadidos 7-dic) |
| 502 | Foco visible en todos los controles | ya existía (foco visible, a11y-b8/b18.css) |
| 503 | Textos alternativos en todas las fotos | ya existía (todas las fotos con texto alternativo; comprobado 7-dic) |
| 504 | Etiquetas ARIA en iconos | pendiente |
| 505 | Contraste AA comprobado en cada build | pendiente |
| 506 | Tamaño de toque mínimo 44 px | pendiente |
| 507 | Lector de pantalla: anunciar cambios de resultados | ya existía (contador de resultados con aria-live) |
| 508 | Saltar al contenido | ya existía (enlace «Saltar al contenido») |
| 509 | Idioma declarado en cada página | ya existía (lang en y es en cada página) |
| 510 | Español completo en todas las páginas | ya existía (español completo /es con control cero inglés) |
| 511 | Alemán para listas y fichas principales | pendiente |
| 512 | Francés para listas y fichas principales | pendiente |
| 513 | Neerlandés para listas y fichas principales | pendiente |
| 514 | Polaco para listas y fichas principales | pendiente |
| 515 | Ruso para listas y fichas principales | pendiente |
| 516 | Italiano (nuevo) | pendiente |
| 517 | Portugués (nuevo) | pendiente |
| 518 | Danés (nuevo, por las casas de Dinamarca) | pendiente |
| 519 | Sueco (nuevo) | pendiente |
| 520 | Detección de idioma por país del visitante | pendiente |
| 521 | Selector de idioma visible | pendiente |
| 522 | Monedas por país del visitante | pendiente |
| 523 | Formatos de fecha y número por idioma | pendiente |
| 524 | Unidades (m² y pies²) según país | pendiente |
| 525 | Revisión nativa de textos clave | pendiente |
| 526 | Glosario por idioma | pendiente |
| 527 | Traducción de reglas de compra | pendiente |
| 528 | Traducción de guías | pendiente |
| 529 | Traducción de FAQ | pendiente |
| 530 | Traducción de emails | pendiente |
| 531 | Traducción de alertas | pendiente |
| 532 | Comprobación «cero inglés» en páginas /es | pendiente |
| 533 | Comprobación de mezcla de idiomas en el resto | pendiente |
| 534 | Accesibilidad de gráficos (tablas alternativas) | pendiente |
| 535 | Accesibilidad del mapa (lista alternativa) | pendiente |
| 536 | Subtítulos en vídeos | pendiente |
| 537 | Lenguaje claro (frases cortas) | pendiente |
| 538 | Modo alto contraste | pendiente |
| 539 | Reducir movimiento | hecho 7-dic (igual que 44) |
| 540 | Formularios accesibles con errores anunciados | pendiente |
| 541 | Fechas relativas legibles («hace 2 días») | pendiente |
| 542 | Comprobación axe en 20 páginas por build | ya existía (scripts/a11y-check.mjs, axe en 20 páginas) |
| 543 | Informe de accesibilidad semanal | pendiente |
| 544 | Pruebas con móviles pequeños (320 px) | pendiente |
| 545 | Pruebas con tablets | pendiente |
| 546 | Pruebas con navegadores antiguos | pendiente |
| 547 | Pruebas con conexión lenta | pendiente |
| 548 | Pruebas sin JavaScript (contenido básico) | pendiente |
| 549 | Pruebas con zoom al 200% | pendiente |
| 550 | Declaración de accesibilidad | pendiente |

## L. Seguridad y fiabilidad (551-600)

| # | Mejora | Estado |
|---|---|---|
| 551 | Revocar EXECUTE en funciones internas nuevas (comprobación automática) | ya existía (comprobación de revocar EXECUTE en los tests) |
| 552 | Cabeceras de seguridad (CSP completa) | ya existía (cabeceras de seguridad en el worker: frame-ancestors, Permissions-Policy, nosniff) |
| 553 | Límite de peticiones por IP en formularios | ya existía (límites por persona y por red en la función de votos y formularios) |
| 554 | Captcha invisible en formularios públicos | pendiente |
| 555 | Validación de entradas en el servidor | pendiente |
| 556 | Secretos nunca en el repositorio (escáner) | pendiente |
| 557 | Rotación de claves trimestral | pendiente |
| 558 | Copias de seguridad diarias comprobadas | pendiente |
| 559 | Prueba de restauración mensual | pendiente |
| 560 | Monitor de disponibilidad cada 4 h (existe) y cada 15 min | ya existía (uptime cada 4 h) |
| 561 | Alertas por email de caídas | pendiente |
| 562 | Página de estado | pendiente |
| 563 | Registro de errores del navegador | pendiente |
| 564 | Registro de errores de las funciones | pendiente |
| 565 | Reintentos con espera en llamadas externas | pendiente |
| 566 | Tiempo máximo en todas las llamadas | pendiente |
| 567 | Modo degradado si la base de datos está pausada | pendiente |
| 568 | Snapshot de respaldo si falla el del día | pendiente |
| 569 | Comprobación de límite de archivos de Cloudflare Pages | pendiente |
| 570 | Guardia contra borrado de fotos | pendiente |
| 571 | Revisión de permisos de buckets | pendiente |
| 572 | Borrado solo del dueño en buckets | pendiente |
| 573 | Política RLS revisada tabla por tabla | pendiente |
| 574 | Auditoría de dependencias (npm audit) semanal | pendiente |
| 575 | Actualizar dependencias con pruebas | pendiente |
| 576 | Pruebas de extremo a extremo de flujos clave | pendiente |
| 577 | Pruebas de las 5 páginas principales en cada PR | pendiente |
| 578 | Pruebas de la búsqueda en vivo con costes | pendiente |
| 579 | Límite de gasto de la IA por día | pendiente |
| 580 | Registro de gasto de la IA | pendiente |
| 581 | Protección contra scraping abusivo | pendiente |
| 582 | Robots: permitir buscadores, limitar abusos | pendiente |
| 583 | Privacidad: analítica tras consentimiento | ya existía (analítica de RealHunt tras el consentimiento) |
| 584 | Privacidad: datos mínimos en formularios | pendiente |
| 585 | Privacidad: borrado de leads antiguos | pendiente |
| 586 | Cumplimiento RGPD documentado | pendiente |
| 587 | Registro de tratamientos | pendiente |
| 588 | Contrato con encargados (Supabase, Cloudflare) | pendiente |
| 589 | Cookies solo necesarias por defecto | pendiente |
| 590 | Política de retención de datos | pendiente |
| 591 | Plan de respuesta a incidentes | pendiente |
| 592 | Contactos de emergencia | pendiente |
| 593 | Documentación de operaciones | pendiente |
| 594 | Manual de publicación actualizado | pendiente |
| 595 | Runbook de caídas | pendiente |
| 596 | Runbook de fotos perdidas | pendiente |
| 597 | Runbook de snapshot roto | pendiente |
| 598 | Runbook de límite de archivos | pendiente |
| 599 | Revisión trimestral de seguridad | pendiente |
| 600 | Informe de seguridad a Carlos | pendiente |

## M. Analítica y aprendizaje (601-650)

| # | Mejora | Estado |
|---|---|---|
| 601 | Eventos: ver ficha, guardar, ver anuncio, alerta | ya existía (eventos rh_value: guardar, ver anuncio, alerta) |
| 602 | Embudo de búsqueda a ficha a anuncio | pendiente |
| 603 | Tasa de clic en tarjetas por posición | pendiente |
| 604 | Casas más vistas por semana | pendiente |
| 605 | Países más buscados | pendiente |
| 606 | Búsquedas sin resultados (para captar casas) | ya existía (evento rh_search_no_results) |
| 607 | Términos de búsqueda más usados | pendiente |
| 608 | Tiempo en ficha | pendiente |
| 609 | Rebote por tipo de página | pendiente |
| 610 | Tráfico por fuente (Google, Bing, IA) | ya existía (rh_landing con source_kind: buscador, IA, redes, directo) |
| 611 | Tráfico desde asistentes de IA (referer) | ya existía (rh_ai_referral) |
| 612 | Páginas de entrada principales | ya existía (landing_family) |
| 613 | Páginas de salida | pendiente |
| 614 | Mapa de calor (Clarity) revisado mensualmente | no hecho: necesita a Carlos (Clarity está, revisarlo es tarea de una persona) |
| 615 | Grabaciones revisadas para fallos de uso | no hecho: necesita a Carlos |
| 616 | Panel en /seo-report con tráfico | ya existía (/seo-report) |
| 617 | Objetivos semanales y resultado | pendiente |
| 618 | Informe semanal a Carlos por email | no hecho: necesita a Carlos (no se envía nada sin su permiso) |
| 619 | Cohortes de usuarios registrados | pendiente |
| 620 | Retención de alertas | pendiente |
| 621 | Bajas de newsletter y motivo | pendiente |
| 622 | Conversiones a Insider | no hecho: necesita a Carlos |
| 623 | Ingresos por afiliados | no hecho: necesita a Carlos |
| 624 | Clics en enlaces de afiliados | no hecho: necesita a Carlos |
| 625 | Pruebas A/B con resultados documentados | pendiente |
| 626 | Velocidad real por país del visitante | pendiente |
| 627 | Errores por navegador | hecho 7-dic (evento rh_js_error: tipo de error, página y navegador, sin datos personales, solo con consentimiento) |
| 628 | Errores por página | hecho 7-dic (igual que 627) |
| 629 | Uso del buscador con IA y coste por búsqueda | pendiente |
| 630 | Calidad de las casas de la búsqueda en vivo | pendiente |
| 631 | Casas guardadas por país | pendiente |
| 632 | Relación nota/clics (¿la nota predice interés?) | pendiente |
| 633 | Ajuste de pesos de la nota con datos (documentado) | pendiente |
| 634 | Predicción de casas que se venden rápido | pendiente |
| 635 | Precio medio de casas vendidas vs publicadas | pendiente |
| 636 | Tiempo medio en venta por país | pendiente |
| 637 | Alertas de cambios bruscos de tráfico | pendiente |
| 638 | Comparar semanas | pendiente |
| 639 | Datos de Search Console en el panel | no hecho: necesita a Carlos (acceso a Search Console) |
| 640 | Datos de Bing Webmaster en el panel | no hecho: necesita a Carlos (acceso a Bing Webmaster) |
| 641 | Posición media por palabra clave | no hecho: necesita a Carlos |
| 642 | Palabras clave con impresiones sin clics (mejorar títulos) | no hecho: necesita a Carlos |
| 643 | Páginas con CTR bajo | no hecho: necesita a Carlos |
| 644 | Páginas que pierden posiciones | no hecho: necesita a Carlos |
| 645 | Enlaces entrantes nuevos | no hecho: necesita a Carlos |
| 646 | Menciones en prensa | pendiente |
| 647 | Menciones en asistentes de IA (pruebas mensuales) | pendiente |
| 648 | Encuesta de salida corta | pendiente |
| 649 | Feedback en cada ficha | pendiente |
| 650 | Revisión mensual de aprendizajes | pendiente |

## N. Móvil y app (651-700)

| # | Mejora | Estado |
|---|---|---|
| 651 | PWA instalable | ya existía (manifest standalone y aviso de instalar) |
| 652 | Icono y pantalla de inicio | ya existía (iconos y manifest) |
| 653 | Funcionar sin conexión con casas guardadas | en parte (service worker guarda fotos y archivos; las fichas necesitan conexión) |
| 654 | Notificaciones push opcionales | no hecho: las notificaciones push necesitan un servidor que las envíe; las alertas van por email |
| 655 | Barra de pestañas inferior revisada | ya existía (barra de pestañas inferior) |
| 656 | Gestos de deslizar entre fotos | ya existía (deslizar entre fotos) |
| 657 | Gestos para guardar/descartar (modo descubrir) | ya existía (/swipe) |
| 658 | Modo «descubrir» tipo tarjetas | ya existía (/swipe) |
| 659 | Compartir nativo del móvil | ya existía (compartir nativo) |
| 660 | Abrir mapas nativos para la ubicación | ya existía (enlace a mapas) |
| 661 | Botón llamar/WhatsApp al anunciante (registrado) | no hecho: necesita a Carlos (no publicamos teléfonos; acuerdos con anunciantes) |
| 662 | Teclado numérico en campos de precio | ya existía (teclado numérico en precios) |
| 663 | Filtros en hoja inferior | ya existía (filtros en hoja inferior) |
| 664 | Volver atrás conserva la posición exacta | ya existía (ScrollKeeper) |
| 665 | Carga progresiva de listas | ya existía («ver más») |
| 666 | Imágenes adaptadas a pantallas pequeñas | ya existía (miniaturas y srcset) |
| 667 | Texto legible sin zoom | ya existía (letra mínima 12 px) |
| 668 | Botones al alcance del pulgar | pendiente |
| 669 | Menú simplificado | pendiente |
| 670 | Modo ahorro de datos | ya existía (save-data) |
| 671 | Detección de conexión lenta | ya existía (conexión lenta) |
| 672 | Pantallas de carga claras | ya existía (skeletons) |
| 673 | Evitar ventanas emergentes en móvil | ya existía (sin ventana de email en /map) |
| 674 | Banner de instalación discreto | pendiente |
| 675 | Atajo a «mis casas» | ya existía (pestaña Guardadas) |
| 676 | Widget de casas nuevas (PWA) | pendiente |
| 677 | Compatibilidad con Safari iOS antiguo | pendiente |
| 678 | Compatibilidad con Android Go | pendiente |
| 679 | Pruebas en iPhone SE | pendiente |
| 680 | Pruebas en Android de gama baja | pendiente |
| 681 | Orientación horizontal en galería | pendiente |
| 682 | Zoom en fotos con pellizco | ya existía (zoom en el mapa; la galería usa el zoom del navegador) |
| 683 | Mapa a pantalla completa en móvil | pendiente |
| 684 | Ubicación del usuario para «casas cerca» | ya existía («cerca de mí» en el mapa) |
| 685 | Modo noche automático | ya existía (modo oscuro automático) |
| 686 | Vibración suave al guardar (si se permite) | ya existía (vibración al guardar) |
| 687 | Rendimiento en scroll largo | pendiente |
| 688 | Listas virtualizadas | pendiente |
| 689 | Imágenes con lazy loading nativo | ya existía (lazy loading nativo) |
| 690 | Precarga de la siguiente página de resultados | pendiente |
| 691 | Búsqueda por voz | hecho 7-dic (solo aparece si el navegador puede usar el micrófono; la web lo tiene bloqueado, así que hoy no sale) |
| 692 | Lector de QR para fichas impresas | ya existía (QR en la ficha impresa) |
| 693 | Enlaces profundos a fichas | ya existía (/deal/<slug>) |
| 694 | Compartir lista por enlace | ya existía (listas con enlace) |
| 695 | Copiar enlace con un toque | ya existía (copiar enlace) |
| 696 | Volver arriba con un toque | ya existía (volver arriba) |
| 697 | Avisos sin bloquear la pantalla | ya existía (avisos pequeños abajo) |
| 698 | Reducción de JS en móvil | pendiente |
| 699 | Medición separada de móvil y escritorio | pendiente |
| 700 | App store (fase futura) | no hecho: necesita a Carlos |

## O. Mapa (701-750)

| # | Mejora | Estado |
|---|---|---|
| 701 | Pines con precio | ya existía (pines con precio) |
| 702 | Clusters por zoom | en parte (los pines no se solapan; sin clusters) |
| 703 | Filtros dentro del mapa | ya existía (filtros en /map) |
| 704 | Buscar al mover el mapa | ya existía (la lista sigue lo que se ve al mover el mapa) |
| 705 | Lista sincronizada con el mapa | ya existía (lista sincronizada) |
| 706 | Tarjeta al tocar un pin | ya existía (tarjeta al tocar un pin) |
| 707 | Capas: costa, aeropuertos, ciudades | ya existía (capas) |
| 708 | Capa de precios medios por región | pendiente |
| 709 | Capa de clima | pendiente |
| 710 | Dibujar zona de búsqueda | pendiente |
| 711 | Guardar zona | pendiente |
| 712 | Alerta por zona | pendiente |
| 713 | Distancia desde un punto elegido | pendiente |
| 714 | Ruta al aeropuerto más cercano | pendiente |
| 715 | Botones de región (Europa, Américas, Asia) | ya existía (botones de región) |
| 716 | Recordar la última vista | ya existía (volver a la misma vista) |
| 717 | Volver de una ficha a la misma vista (existe) | ya existía |
| 718 | Pines sin solaparse (existe) | ya existía |
| 719 | Teselas ligeras | pendiente |
| 720 | Atribución correcta de mapas | ya existía (atribución de OpenStreetMap) |
| 721 | Mapa estático en fichas (imagen) | pendiente |
| 722 | Mapa de país en páginas de país | pendiente |
| 723 | Mapa de región | pendiente |
| 724 | Mapa de pueblo | pendiente |
| 725 | Mapa en páginas de lista | pendiente |
| 726 | Leyenda clara de colores por nota | ya existía (leyenda de colores) |
| 727 | Modo satélite opcional | ya existía (satélite) |
| 728 | Accesible con teclado | ya existía (pines con teclado) |
| 729 | Lista alternativa para lectores de pantalla | ya existía (lista de casas junto al mapa) |
| 730 | Carga diferida del mapa | ya existía (mapa diferido en fichas) |
| 731 | Menos JS en el mapa | pendiente |
| 732 | Coordenadas aproximadas por privacidad | ya existía (zona aproximada) |
| 733 | Marcar casas guardadas en el mapa | hecho 7-dic (las casas guardadas en este navegador salen con borde y ◆ en su pin; en pines agrupados no) |
| 734 | Marcar casas vistas | ya existía (✓ en casas vistas) |
| 735 | Ocultar descartadas | pendiente |
| 736 | Contador de casas visibles | ya existía («4 de 998 casas en esta vista») |
| 737 | Zoom a resultados | ya existía (zoom a resultados) |
| 738 | Zoom a país desde la portada | pendiente |
| 739 | Mapa en el comparador | pendiente |
| 740 | Mapa en emails (imagen) | pendiente |
| 741 | Mapa en la imagen OG del país | pendiente |
| 742 | Pines de casas vendidas (gris) | pendiente |
| 743 | Pines de casas nuevas (destacados) | pendiente |
| 744 | Filtro por distancia al mar en el mapa | pendiente |
| 745 | Filtro por distancia a aeropuerto en el mapa | pendiente |
| 746 | Mapa de calor de casas por país | pendiente |
| 747 | Mapa embebible | pendiente |
| 748 | Exportar zona a GPX/KML | pendiente |
| 749 | Medir distancia en el mapa | pendiente |
| 750 | Velocidad del mapa en móvil | pendiente |

## P. Comunicación y crecimiento (751-800)

| # | Mejora | Estado |
|---|---|---|
| 751 | Newsletter semanal automática con 5 casas | en parte (Top 10 semanal automático; el envío por email necesita permiso de Carlos) |
| 752 | Plantilla de newsletter cuidada | pendiente |
| 753 | Email de bienvenida con las mejores casas | no hecho: necesita a Carlos |
| 754 | Publicaciones en redes con fotos propias de casas (permitidas) | no hecho: necesita a Carlos (nada se publica en redes sin él) |
| 755 | Calendario de contenido | no hecho: necesita a Carlos |
| 756 | Hilos de «casa de la semana» | no hecho: necesita a Carlos |
| 757 | Vídeos cortos generados con fotos (cuando se permita) | no hecho: necesita a Carlos |
| 758 | Pinterest de casas | no hecho: necesita a Carlos |
| 759 | Reddit: respuestas útiles (sin spam) | no hecho: necesita a Carlos |
| 760 | Foros de expatriados: guías útiles | no hecho: necesita a Carlos |
| 761 | Colaboraciones con blogs de expatriados | no hecho: necesita a Carlos |
| 762 | Notas de prensa con estudios propios | no hecho: necesita a Carlos |
| 763 | Datos para periodistas | ya existía (/press y /research con datos citables) |
| 764 | Página de prensa con descargas | ya existía (/press) |
| 765 | Insignia «casa elegida por RealHunt» para agencias | ya existía (/badge para agencias) |
| 766 | Widget para blogs | ya existía (/embed) |
| 767 | Enlaces desde otras webs de Carlos (con sentido) | no hecho: necesita a Carlos |
| 768 | Guest posts en webs de viajes | no hecho: necesita a Carlos |
| 769 | Podcast/entrevistas | no hecho: necesita a Carlos |
| 770 | Concursos (sin sorteos engañosos) | no hecho: necesita a Carlos |
| 771 | Programa de referidos | ya existía (código de invitación) |
| 772 | Comunidad de cazadores | ya existía (cazadores, /hunter) |
| 773 | Ranking público de cazadores | ya existía (/leaderboard) |
| 774 | Agradecimientos públicos a quien propone casas | pendiente |
| 775 | Encuestas a lectores | pendiente |
| 776 | Contenido por temporada (verano, Navidad) | pendiente |
| 777 | Contenido por país en su idioma | pendiente |
| 778 | SEO para «cheap houses in Denmark» | ya existía (/homes/denmark/cheap) |
| 779 | SEO para «casas baratas en Dinamarca» | ya existía (/es/homes/denmark) |
| 780 | SEO para «billige huse» (danés) | pendiente |
| 781 | SEO para «tanie domy» (polaco) | ya existía (páginas en polaco) |
| 782 | SEO para «günstige Häuser Dänemark» (alemán) | ya existía (páginas en alemán) |
| 783 | Respuestas en asistentes de IA (datos claros y citables) | ya existía (llms.txt, /answers, datos abiertos) |
| 784 | Datos citables con fecha y fuente | ya existía (cifras con fecha y fuente) |
| 785 | Páginas «mejores casas por menos de X» actualizadas | ya existía (tramos de precio por país) |
| 786 | Página «casas de la semana» | pendiente |
| 787 | Página «bajadas de precio» | ya existía (/price-drops) |
| 788 | Página «recién añadidas» | ya existía (/new) |
| 789 | Email de bajadas de precio | ya existía (bajadas en las alertas por email) |
| 790 | Email de nuevas casas por país | ya existía (alertas por país) |
| 791 | Alertas por Telegram | no hecho: necesita a Carlos |
| 792 | Alertas por WhatsApp (opt-in) | no hecho: necesita a Carlos |
| 793 | RSS por filtro | en parte 7-dic (RSS por país; no por cada filtro) |
| 794 | Integración con calendario para visitas | pendiente |
| 795 | Compartir comparación | ya existía (compartir comparación) |
| 796 | Imagen OG de comparación | pendiente |
| 797 | Imagen OG de lista guardada | pendiente |
| 798 | Enlaces cortos | ya existía (enlaces cortos /s/) |
| 799 | Medir crecimiento semanal | pendiente |
| 800 | Objetivo: 10.000 visitas/mes | no hecho: necesita a Carlos |

## Q. Panel interno /hunt/admin (801-850)

| # | Mejora | Estado |
|---|---|---|
| 801 | Vista de pendientes por país | ya existía (pendientes en /hunt/admin) |
| 802 | Aprobar/rechazar con motivo | pendiente |
| 803 | Vista previa de nota antes de aprobar | ya existía (vista previa con lo que falta antes de aprobar) |
| 804 | Hojas de fotos en el panel | hecho 7-dic (scripts/contact_sheet.py; en el panel se ven todas las fotos en la vista previa) |
| 805 | Marcar fotos a excluir | pendiente |
| 806 | Reordenar fotos | pendiente |
| 807 | Editar textos con vista previa | pendiente |
| 808 | Editar títulos y tipo de casa | pendiente |
| 809 | Editar coordenadas en mapa | pendiente |
| 810 | Traducciones pendientes | pendiente |
| 811 | Reparar español con un clic | pendiente |
| 812 | Ver historial de cambios | ya existía (historial de cambios por casa) |
| 813 | Ver quién hizo qué | pendiente |
| 814 | Estadísticas de calidad | pendiente |
| 815 | Casas sin confirmar | ya existía (casas sin confirmar) |
| 816 | Casas con informes de vendida | ya existía (informes de vendida) |
| 817 | Casas con fotos rotas | pendiente |
| 818 | Casas duplicadas | hecho 7-dic (panel «Site state»: casas que parecen repetidas; encontró una en Cumbre del Sol y se pasó a pendiente) |
| 819 | Envíos de usuarios | ya existía (envíos) |
| 820 | Mensajes de contacto | pendiente |
| 821 | Leads | ya existía (leads) |
| 822 | Suscriptores | ya existía (suscriptores) |
| 823 | Alertas activas | ya existía (alertas) |
| 824 | Búsquedas en vivo y coste | ya existía (coste de la búsqueda en vivo) |
| 825 | Límites de IA | pendiente |
| 826 | Estado de publicación | hecho 7-dic (build en vivo en el panel) |
| 827 | Último build en vivo | hecho 7-dic (igual que 826) |
| 828 | Botón publicar ahora | pendiente |
| 829 | Botón reconstruir snapshot | pendiente |
| 830 | Registro de trabajos de GitHub | pendiente |
| 831 | Errores recientes | pendiente |
| 832 | Peso de páginas | pendiente |
| 833 | Velocidad real | pendiente |
| 834 | Tráfico del día | ya existía (visitas) |
| 835 | Top búsquedas | pendiente |
| 836 | Búsquedas sin resultado | pendiente |
| 837 | Países con pocas casas | hecho 7-dic (países con menos de 3 casas en el panel: hoy 15) |
| 838 | Pueblos cubiertos | pendiente |
| 839 | Objetivos semanales | pendiente |
| 840 | Notas internas | pendiente |
| 841 | Exportar datos | ya existía (exportar) |
| 842 | Importar casas por JSON | pendiente |
| 843 | Plantillas de texto | pendiente |
| 844 | Lista de frases prohibidas (tono IA, rayas largas) | ya existía (control de rayas largas y tono en cada build) |
| 845 | Comprobador de textos | pendiente |
| 846 | Comprobador de traducciones | pendiente |
| 847 | Comprobador de percentiles por país | pendiente |
| 848 | Simulador de nota | pendiente |
| 849 | Acceso solo admins (comprobado) | ya existía (acceso solo admins) |

## R. Pruebas y calidad de código (851-900)

| # | Mejora | Estado |
|---|---|---|
| 850 | Tests de la nota con casos reales | ya existía (nota-logic.test) |
| 851 | Tests de filtros | ya existía (find-filters, filter-chips) |
| 852 | Tests de ordenación | pendiente |
| 853 | Tests de traducción de lugares | ya existía (lang-country-names) |
| 854 | Tests de títulos por idioma | ya existía (lang-pack, lang-texts) |
| 855 | Tests de tipo de casa | ya existía (home-kind) |
| 856 | Tests de precios y monedas | ya existía (price-logic) |
| 857 | Tests de costes por país | ya existía (tools-logic, check-logic) |
| 858 | Tests de reglas de compra | ya existía (rules-langs) |
| 859 | Tests de páginas prerenderizadas | ya existía (listings, deal-shell) |
| 860 | Tests de sitemap | ya existía (seo-polish) |
| 861 | Tests de hreflang | ya existía (seo-polish, es-urls) |
| 862 | Tests de datos estructurados | ya existía (home-article) |
| 863 | Tests de accesibilidad | ya existía (a11y-t17) |
| 864 | Tests de peso | ya existía (perf-t16, round10-home-weight) |
| 865 | Tests del worker | pendiente |
| 866 | Tests de redirecciones | ya existía (seo-polish, tech-rules) |
| 867 | Tests de la búsqueda en vivo | ya existía (livesearch-core) |
| 868 | Tests de alertas | pendiente |
| 869 | Tests de emails | pendiente |
| 870 | Tests de formularios | pendiente |
| 871 | Tests de inicio de sesión | ya existía (auth-access) |
| 872 | Tests de guardado offline | pendiente |
| 873 | Tests de comparador | ya existía (compare-logic, compare-saved) |
| 874 | Tests de mapa | ya existía (round10-map) |
| 875 | Tests visuales (capturas) de 10 páginas | pendiente |
| 876 | Tests en móvil y escritorio | ya existía (browserCheck tras cada publicación, móvil y escritorio) |
| 877 | Tests de idiomas | ya existía (lang-*) |
| 878 | Tests de rendimiento del filtro | pendiente |
| 879 | Tests de seguridad SQL | ya existía (revocar EXECUTE en tests) |
| 880 | TypeScript estricto en módulos nuevos | pendiente |
| 881 | Lint sin avisos | pendiente |
| 882 | Formato automático | pendiente |
| 883 | Código muerto eliminado | pendiente |
| 884 | Módulos grandes divididos | pendiente |
| 885 | Comentarios útiles | pendiente |
| 886 | Documentación de arquitectura | pendiente |
| 887 | Documentación de datos | pendiente |
| 888 | Documentación de despliegue | pendiente |
| 889 | Guía para nuevas sesiones | pendiente |
| 890 | Plantilla de PR | pendiente |
| 891 | Revisión automática de PR | pendiente |
| 892 | CI más rápido (caché) | ya existía (caché de npm en CI) |
| 893 | CI en paralelo | pendiente |
| 894 | Builds reproducibles | pendiente |
| 895 | Versionado del snapshot | pendiente |
| 896 | Migraciones aditivas con ensayo | ya existía (regla fija) |
| 897 | Scripts con modo prueba | ya existía (jobs con ensayo ROLLBACK) |
| 898 | Registro de decisiones | pendiente |
| 899 | Changelog | ya existía (/research/data-changelog y /corrections) |

## S. Experiencia de compra (901-950)

| # | Mejora | Estado |
|---|---|---|
| 900 | Paso a paso de compra por país | pendiente |
| 901 | Lista de documentos necesarios por país | pendiente |
| 902 | Plazos típicos de compra | pendiente |
| 903 | Costes notariales y registro explicados | pendiente |
| 904 | Impuestos de compra por país | pendiente |
| 905 | Impuestos anuales por país | pendiente |
| 906 | Cómo abrir cuenta bancaria | pendiente |
| 907 | Cómo conseguir número fiscal | pendiente |
| 908 | Hipotecas para no residentes | pendiente |
| 909 | Seguro de hogar | pendiente |
| 910 | Inspección técnica antes de comprar | pendiente |
| 911 | Cómo negociar el precio | pendiente |
| 912 | Cómo hacer una oferta | pendiente |
| 913 | Señal y contrato de arras/equivalente | pendiente |
| 914 | Riesgos legales comunes | pendiente |
| 915 | Cargas y deudas de la casa | pendiente |
| 916 | Comprobación de registro de la propiedad | pendiente |
| 917 | Permisos de reforma | pendiente |
| 918 | Licencias de alquiler turístico | pendiente |
| 919 | Residencia y visados al comprar | pendiente |
| 920 | Mudanza internacional | pendiente |
| 921 | Conexiones (luz, agua, internet) | pendiente |
| 922 | Primeros pasos tras comprar | pendiente |
| 923 | Gestión a distancia | pendiente |
| 924 | Alquilar mientras no se usa | pendiente |
| 925 | Vender más adelante | pendiente |
| 926 | Calculadora de rentabilidad (sin prometer) | pendiente |
| 927 | Calculadora de costes de mantenimiento | pendiente |
| 928 | Calculadora de reforma | pendiente |
| 929 | Calculadora de cambio de divisa | pendiente |
| 930 | Calculadora de hipoteca | pendiente |
| 931 | Calculadora de impuestos de compra | pendiente |
| 932 | Comparador de países para vivir | pendiente |
| 933 | Comparador de costes de vida | pendiente |
| 934 | Comparador de clima | pendiente |
| 935 | Comparador de sanidad | pendiente |
| 936 | Comparador de internet | pendiente |
| 937 | Comparador de seguridad | pendiente |
| 938 | Guía para jubilados | pendiente |
| 939 | Guía para nómadas digitales | pendiente |
| 940 | Guía para familias | pendiente |
| 941 | Guía para inversores (sin promesas) | pendiente |
| 942 | Guía para casas de vacaciones | pendiente |
| 943 | Guía de reforma de casas antiguas | pendiente |
| 944 | Guía de casas de madera | pendiente |
| 945 | Guía de casas con tejado de paja | pendiente |
| 946 | Guía de casas rurales | pendiente |
| 947 | Preguntas a hacer al vendedor | pendiente |
| 948 | Checklist de visita | pendiente |
| 949 | Plantilla de email al vendedor | pendiente |

## T. Expansión de catálogo (951-1000)

| # | Mejora | Estado |
|---|---|---|
| 950 | Países sin casas: Georgia (hecho, 1) | hecho 7-dic (Ruispiri, nota 95) |
| 951 | Países sin casas: Eslovaquia | pendiente |
| 952 | Países sin casas: Hungría | pendiente |
| 953 | Países sin casas: Lituania | pendiente |
| 954 | Países sin casas: Moldavia | pendiente |
| 955 | Países sin casas: Armenia | pendiente |
| 956 | Países sin casas: Ghana | pendiente |
| 957 | Países sin casas: Camboya | pendiente |
| 958 | Países sin casas: Puerto Rico (con m² comprobados) | pendiente |
| 959 | Países sin casas: Islandia | pendiente |
| 960 | Países sin casas: Malta | pendiente |
| 961 | Países sin casas: Luxemburgo | pendiente |
| 962 | Países sin casas: Australia | pendiente |
| 963 | Países sin casas: Nueva Zelanda | pendiente |
| 964 | Países sin casas: Filipinas | pendiente |
| 965 | Países sin casas: Malasia | pendiente |
| 966 | Países sin casas: Vietnam | pendiente |
| 967 | Países sin casas: Costa Rica | pendiente |
| 968 | Países sin casas: Honduras | pendiente |
| 969 | Países sin casas: El Salvador | pendiente |
| 970 | Países casi vacíos: Perú | pendiente |
| 971 | Países casi vacíos: Argentina | pendiente |
| 972 | Países casi vacíos: Marruecos | pendiente |
| 973 | Países casi vacíos: Indonesia | pendiente |
| 974 | Países casi vacíos: Montenegro | pendiente |
| 975 | Países casi vacíos: Noruega | pendiente |
| 976 | Quebec (Centris) con casas 90+ | pendiente |
| 977 | Más pueblos de Dinamarca cuando bajen los percentiles | pendiente |
| 978 | Suecia con fuentes nuevas | pendiente |
| 979 | Finlandia (1 hueco) | pendiente |
| 980 | Reino Unido (2 huecos) | pendiente |
| 981 | Bosnia con fotos sin marca de agua | pendiente |
| 982 | Serbia con fotos descargables | pendiente |
| 983 | Letonia con mejores casas | pendiente |
| 984 | Polonia con casas en buen estado | pendiente |
| 985 | Estados Unidos: ciudades nuevas | pendiente |
| 986 | Canadá: provincias nuevas | pendiente |
| 987 | Japón: akiya revisadas | pendiente |
| 988 | Italia: pueblos nuevos | pendiente |
| 989 | España: pueblos nuevos | pendiente |
| 990 | Francia: pueblos nuevos | pendiente |
| 991 | Portugal: pueblos nuevos | pendiente |
| 992 | Grecia: islas nuevas | pendiente |
| 993 | Bulgaria: pueblos nuevos | pendiente |
| 994 | Croacia: interior | pendiente |
| 995 | Rumanía: pueblos nuevos | pendiente |
| 996 | Chequia: pueblos nuevos | pendiente |
| 997 | Eslovenia: pueblos nuevos | pendiente |
| 998 | Uruguay y Paraguay: más casas | pendiente |
| 999 | Página pública con el estado de esta lista | pendiente |
| 1000 | Objetivo: 300 casas nuevas 90+ (146 hechas) | pendiente |
