# Podcaster — Prueba técnica Frontend Senior / Tech Lead (Inditex)

SPA para explorar los 100 podcasts musicales más populares de Apple, consultar el detalle de cada podcast y escuchar sus episodios con un reproductor nativo.

Proyecto orientado a un perfil **Tech Lead Frontend transversal**: además de cumplir el enunciado, prioriza Clean Code, arquitectura por capas, calidad automatizada, accesibilidad, rendimiento y decisiones técnicas documentadas.

## Stack

- **React 19** + **TypeScript** en modo estricto
- **React Router DOM** con URLs limpias basadas en History API
- **Webpack 5** para desarrollo y producción
- **CSS Modules** y variables CSS desde cero
- **Context API** y custom hooks para la gestión de estado
- **Vitest** + **Testing Library** para tests
- **ESLint 10** + **Prettier** para calidad y formato
- **DOMPurify** para sanear el HTML de las descripciones de episodios

## Requisitos

- Node.js `>= 22.15.0` (recomendado `24`, ver `.nvmrc`)
- npm

## Puesta en marcha

```bash
npm ci
npm run dev
```

La aplicación queda disponible en `http://localhost:3000`.

### Modo producción

```bash
npm run build
npm run preview
```

El build se genera en `dist/` con assets concatenados, minificados y hasheados. El servidor de preview sirve la aplicación en `http://localhost:4173` con fallback SPA para recargas en rutas profundas como `/podcast/123/episode/456`.

## Scripts

| Script                  | Descripción                                                    |
| ----------------------- | -------------------------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo con assets sin minificar y fallback SPA |
| `npm run build`         | Typecheck + build de producción con Webpack                    |
| `npm run preview`       | Sirve `dist/` con fallback SPA                                 |
| `npm run typecheck`     | Comprobación de tipos con `tsc --noEmit`                       |
| `npm run lint`          | ESLint sin warnings permitidos                                 |
| `npm run lint:fix`      | ESLint con autocorrección                                      |
| `npm run format`        | Formatea con Prettier                                          |
| `npm run format:check`  | Comprueba formato sin escribir                                 |
| `npm test`              | Ejecuta los tests una vez                                      |
| `npm run test:watch`    | Ejecuta los tests en modo watch                                |
| `npm run test:coverage` | Ejecuta los tests con cobertura                                |
| `npm run verify`        | Formato + lint + tipos + tests + build de producción           |

## Calidad

```bash
npm run verify
```

La integración continua de GitHub Actions ejecuta `npm run verify` en cada push a `main` y en cada pull request.

## Despliegue

El repositorio incluye `netlify.toml` con build `npm run build`, publicación en `dist/` y rewrite de todas las rutas a `index.html` para mantener URLs limpias.

## Documentación de ingeniería

Las reglas de trabajo, arquitectura objetivo y criterios de aceptación para agentes de IA están en [AGENTS.md](./AGENTS.md).

### Estado actual

Implementado en esta iteración:

- Data router con layout raíz, cabecera con enlace `Podcaster` a `/` y URLs limpias.
- Vista principal `/` con grid responsive de podcasts (4 → 2 → 1 columnas).
- Listado de los 100 podcasts musicales reales de Apple mediante loader y repositorio; el mock temporal de las primeras iteraciones se eliminó y no quedan datos hardcodeados en producción.
- Filtro inmediato por título y autor, contador de resultados y estado vacío accesible.
- Indicador de navegación en cliente en la esquina superior derecha basado en `useNavigation()` y respetuoso con `prefers-reduced-motion`.
- Caché del listado y del detalle durante 24 h en `localStorage`, con claves versionadas, validación del contenido, deduplicación de peticiones y fallback a caché caducada.
- Detalle de podcast navegable en `/podcast/:podcastId`: sidebar reutilizable con imagen, título, autor y descripción; panel `Episodes: N` y tabla de episodios con título, fecha y duración; enlaces desde las tarjetas de la home y hacia el futuro detalle de episodio.
- `PodcastCard` con portada circular que sobresale de la card, título en mayúsculas y `Author: ...`; la altura de cada card se adapta a su contenido.
- Tokens CSS, CSS Modules y componentes propios desde cero, sin librerías de UI.
- Convención de tipos: las props de cada componente viven en `<Componente>.types.ts` y los modelos de dominio en `domain/`.
- Tests de HTTP, API, mappers, caché, repositorio, loaders, filtro, búsqueda, formatos, indicador de navegación, componentes y vistas con Vitest + Testing Library.

Pendiente según el plan de hitos:

- Detalle de episodio (`/podcast/:podcastId/episode/:episodeId`), reproductor nativo y documentación final.

### Arquitectura actual

```text
src/
  app/
    components/NavigationIndicator/ # indicador de navegación en cliente
    context/                        # NavigationLoadingContext y provider
    hooks/useNavigationLoading.ts   # acceso al estado de navegación
    App.tsx                         # shell, cabecera y Outlet
    routes.tsx / router.ts          # definición de rutas y data router
    rootLoader.ts                   # carga del catálogo vía repositorio
  pages/
    HomePage/                       # composición de la vista principal
    PodcastDetailPage/              # composición del detalle de podcast
  features/podcasts/
    api/applePodcastsApi.ts         # endpoints, mapeo DTO listado/lookup y HTTP
    application/
      ttlCache.ts                   # envelope versionado, TTL y validación común
      podcastCache.ts               # caché del listado
      podcastDetailCache.ts         # caché del detalle por podcastId
      podcastDetailLoader.ts        # loader de ruta del detalle
      podcastRepository.ts          # caché + API + deduplicación + fallback
    domain/
      podcast.ts / episode.ts / podcastDetail.ts # modelos y type guards
      filterPodcasts.ts             # filtrado puro por título y autor
    components/
      PodcastCard/ / PodcastGrid/ / SearchBar/
      PodcastSidebar/               # sidebar reutilizable de podcast
      EpisodeList/                  # tabla de episodios con fecha y duración
    hooks/
      usePodcastFilter.ts           # estado de búsqueda memoizado
      usePodcastDetail.ts           # acceso tipado a los datos del loader
    context/PodcastCatalogContext.ts / PodcastCatalogProvider.tsx
  shared/lib/
    httpClient.ts                   # fetch nativo, timeout, abort y fallback
    loadRouteData.ts                # fallback y log común de loaders
    storage.ts                      # adaptador seguro de localStorage
    normalizeText.ts                # normalización de texto para búsqueda
    formatDate.ts / formatDuration.ts / isRecord.ts
  styles/                           # tokens, reset y estilos globales
  test/
    fixtures/podcasts.ts            # fixtures, factories y helpers de API
    render.tsx                      # helpers de render con MemoryRouter/data router
```

- `domain/` no conoce React, DOM, router, `fetch` ni almacenamiento.
- `api/` solo conoce HTTP, DTOs externos y su mapeo a dominio.
- `application/` concentra repositorio, caché, loaders y reglas de datos.
- Los componentes presentacionales reciben props tipadas y no hacen `fetch` ni acceden a `localStorage`.
- `pages/` compone componentes y consume el contexto/hooks de datos.
- Los loaders de React Router resuelven datos a través del repositorio y comparten el fallback de errores mediante `loadRouteData`.
- `shared/` no importa `features/` ni `pages/`.

### Datos, API y caché

- Listado: `https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json`.
- Detalle: `https://itunes.apple.com/lookup?id={podcastId}&media=podcast&entity=podcastEpisode&limit=20`.
- Proxy fallback: `https://api.allorigins.win/raw?url={encodeURIComponent(url)}`.
- `httpClient` usa `fetch` nativo con `AbortController`, timeout de 10 s, intento directo y fallback configurable a AllOrigins.
- Los DTOs se validan con `unknown` y narrowing; `feed.entry` se normaliza de objeto a array, se elige la imagen de mayor tamaño y se mapea al modelo `Podcast`.
- El lookup se mapea a `PodcastDetail`: el podcast sale de `results[0]` (`collectionId`, `collectionName`, `artistName`, `artworkUrl600` con fallbacks) y los episodios de `wrapperType: 'podcastEpisode'`, con `description`/`shortDescription`, `releaseDate`, `trackTimeMillis` y `episodeUrl`/`previewUrl`.
- Como el lookup no incluye la descripción del podcast, el repositorio mezcla el `summary` del catálogo RSS buscando por `collectionId`; si el catálogo no está disponible, el detalle sigue funcionando con `summary` vacío.
- Claves de caché versionadas: `podcaster:podcasts:v1` para el listado y `podcaster:v1:podcast:{podcastId}` para cada detalle. El envelope común guarda `schemaVersion`, `fetchedAt` ISO y `data`, con TTL de 24 h.
- Las entradas corruptas, con esquema inválido, podcasts/episodios malformados o `podcastId` no coincidente se descartan y vuelven a solicitarse.
- Las peticiones concurrentes se deduplican; si la red falla y existe caché caducada, se usa como fallback.
- El acceso a `localStorage` está encapsulado en un adaptador seguro que degrada si lanza errores.
- Los errores se registran únicamente en consola con mensaje y traza; la interfaz no muestra gestión visible de errores.

### Filtrado y navegación

- `normalizeText` pasa a minúsculas, elimina diacríticos, recorta y colapsa espacios.
- `filterPodcasts` busca por título o autor en cada pulsación, sin debounce.
- `usePodcastFilter` memoiza el resultado y expone `query`, `setQuery` y `filteredPodcasts`.
- `SearchBar` alinea el contador en badge azul y el input a la derecha, con etiqueta accesible y contador anunciado con `aria-live`.
- El estado vacío se anuncia con `role="status"`.
- `NavigationLoadingProvider` traduce el estado de `useNavigation()` a contexto; `NavigationIndicator` lo muestra como spinner accesible en la esquina superior derecha y desaparece al terminar la transición.

### Detalle de podcast y sidebar reutilizable

- Ruta `/podcast/:podcastId` con `podcastDetailLoader`, que resuelve el detalle a través del repositorio y devuelve `null` si falla, registrando el error solo en consola.
- `PodcastSidebar` muestra imagen cuadrada, título, autor con prefijo `by` y `Description:` en secciones separadas dentro de una tarjeta; imagen, título y autor enlazan a `/podcast/:podcastId` para poder reutilizar la sidebar desde la futura vista de episodio. Acepta `headingLevel` (`h1` en el detalle, `h2` en el episodio).
- `EpisodeList` renderiza una tabla semántica con columnas `Title`, `Date` y `Duration`; cada título enlaza a `/podcast/:podcastId/episode/:episodeId`.
- `formatDate` usa `Intl.DateTimeFormat('es-ES', { timeZone: 'UTC' })` para mostrar `D/M/YYYY` de forma determinista; `formatDuration` formatea `mm:ss` o `h:mm:ss` y tolera duraciones ausentes o inválidas.
- `PodcastDetailPage` compone la sidebar y el panel `Episodes: N`; el layout pasa de dos columnas a una en móvil y la tabla evita overflow horizontal.
- Los estados vacíos y errores no añaden UI de error: si no hay detalle, la página renderiza la región principal vacía.

### UI, CSS y accesibilidad

- CSS propio con CSS Modules y variables en `src/styles/tokens.css`.
- Paleta, tipografía, espaciados, radios y sombras centralizados en tokens, incluida la sombra del input.
- Grid de 4 columnas en escritorio, 2 en tablet y 1 en móvil; el buscador pasa a ancho completo en móvil.
- Detalle responsive de dos columnas a una, sidebar sin overflow y tabla de episodios adaptable.
- Indicador de navegación con `role="status"` y animación desactivada bajo `prefers-reduced-motion`.
- HTML semántico: `header`, `nav` implícito por enlaces, `main`, `aside`, `section`, `table`/`th`/`td`, `ul`/`li`, `article`; enlaces reales para navegación e imágenes con `alt` descriptivo.
- Foco visible heredado de `global.css` y sin gestión visible de errores.

### Tests

`npm test` ejecuta Vitest con Testing Library. Cobertura actual de este hito:

- `httpClient`: petición directa, fallback, errores HTTP/red, abort y timeout.
- `applePodcastsApi`: mapeo de entradas del listado y del lookup, imagen de mayor tamaño y fallbacks, `feed.entry` objeto, episodios con `episodeUrl`/`previewUrl`, entradas malformadas, payload inválido y fallback AllOrigins.
- `storage`: lectura/escritura/borrado y degradación cuando `localStorage` lanza errores.
- `podcastCache` / `podcastDetailCache`: envelope versionado, `fetchedAt`, límites del TTL (23 h 59 min 59 s vs 24 h), aislamiento por `podcastId` y descarte de JSON/esquema/datos inválidos.
- `podcastRepository`: caché fresca sin red, miss + guardado, refresco de caché caducada, fallback ante fallo de red, deduplicación concurrente, mezcla de `summary` del RSS y propagación de errores sin caché.
- `podcastDetailLoader`: ausencia de `podcastId`, carga con `summary` y registro de errores con retorno `null`.
- `formatDate` / `formatDuration`: formato UTC `D/M/YYYY`, `mm:ss`/`h:mm:ss` y valores inválidos.
- `normalizeText`, `filterPodcasts`, `usePodcastFilter`, `SearchBar` y `HomePage`: filtrado, contador y estado vacío.
- `NavigationIndicator`: visible durante una navegación con loader diferido y oculto al completarse.
- `PodcastCard`, `PodcastGrid`, `PodcastSidebar`, `EpisodeList`, `PodcastDetailPage` y `App`: enlaces, imágenes, autores, grid, sidebar reutilizable, tabla de episodios, data router y navegación home → detalle.
