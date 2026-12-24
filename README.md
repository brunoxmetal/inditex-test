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
- Caché del listado durante 24 h en `localStorage` con clave versionada, validación del contenido, deduplicación de peticiones y fallback a caché caducada.
- `PodcastCard` con portada circular que sobresale de la card, título en mayúsculas y `Author: ...`; la altura de cada card se adapta a su contenido.
- Tokens CSS, CSS Modules y componentes propios desde cero, sin librerías de UI.
- Convención de tipos: las props de cada componente viven en `<Componente>.types.ts` y los modelos de dominio en `domain/`.
- Tests de HTTP, API, mappers, caché, repositorio, filtro, búsqueda, indicador de navegación, componentes y vistas con Vitest + Testing Library.

Pendiente según el plan de hitos:

- Detalle de podcast (`/podcast/:podcastId`), detalle de episodio, reproductor nativo y documentación final.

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
  pages/HomePage/                   # composición de la vista principal
  features/podcasts/
    api/applePodcastsApi.ts         # endpoint, mapeo DTO y cliente HTTP
    application/podcastCache.ts     # caché del listado con TTL de 24 h
    application/podcastRepository.ts # caché + API + deduplicación
    domain/podcast.ts               # modelo Podcast (TypeScript puro)
    domain/filterPodcasts.ts        # filtrado puro por título y autor
    components/PodcastCard/         # componente + CSS Module + types + test
    components/PodcastGrid/         # grid responsive + types + test
    components/SearchBar/           # buscador + contador + types + test
    hooks/usePodcastFilter.ts       # estado de búsqueda y resultado memoizado
    context/PodcastCatalogContext.ts# contexto y hook usePodcasts
    context/PodcastCatalogProvider.tsx
  shared/lib/httpClient.ts          # fetch nativo, timeout, abort y fallback
  shared/lib/storage.ts             # adaptador seguro de localStorage
  shared/lib/normalizeText.ts       # normalización de texto para búsqueda
  styles/                           # tokens, reset y estilos globales
  test/fixtures/podcasts.ts         # fixtures, factories y helpers de tests
```

- `domain/` no conoce React, DOM, router, `fetch` ni almacenamiento.
- `api/` solo conoce HTTP, DTOs externos y su mapeo a dominio.
- `application/` concentra repositorio, caché y reglas de datos.
- Los componentes presentacionales reciben props tipadas y no hacen `fetch` ni acceden a `localStorage`.
- `pages/` compone componentes y consume el contexto/hooks de datos.
- Los loaders de React Router resuelven datos a través del repositorio.

### Datos, API y caché

- Listado: `https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json`.
- Proxy fallback: `https://api.allorigins.win/raw?url={encodeURIComponent(url)}`.
- `httpClient` usa `fetch` nativo con `AbortController`, timeout de 10 s, intento directo y fallback configurable a AllOrigins.
- Los DTOs se validan con `unknown` y narrowing; `feed.entry` se normaliza de objeto a array, se elige la imagen de mayor tamaño y se mapea al modelo `Podcast`.
- Clave de caché versionada `podcaster:podcasts:v1` con `schemaVersion`, `fetchedAt` ISO y TTL de 24 h.
- Las entradas corruptas, con esquema inválido o con podcasts malformados se descartan y vuelven a solicitarse.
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

### UI, CSS y accesibilidad

- CSS propio con CSS Modules y variables en `src/styles/tokens.css`.
- Paleta, tipografía, espaciados, radios y sombras centralizados en tokens, incluida la sombra del input.
- Grid de 4 columnas en escritorio, 2 en tablet y 1 en móvil; el buscador pasa a ancho completo en móvil.
- Indicador de navegación con `role="status"` y animación desactivada bajo `prefers-reduced-motion`.
- HTML semántico: `header`, `nav` implícito por enlaces, `main`, `ul`/`li`, `article`; enlaces reales para navegación e imágenes con `alt` descriptivo.
- Foco visible heredado de `global.css` y sin gestión visible de errores.

### Tests

`npm test` ejecuta Vitest con Testing Library. Cobertura actual de este hito:

- `httpClient`: petición directa, fallback, errores HTTP/red, abort y timeout.
- `applePodcastsApi`: mapeo de entradas, imagen de mayor tamaño, `feed.entry` objeto, entradas malformadas, payload inválido y fallback AllOrigins.
- `storage`: lectura/escritura/borrado y degradación cuando `localStorage` lanza errores.
- `podcastCache`: estructura versionada, `fetchedAt`, TTL (23 h 59 min 59 s vs 24 h) y descarte de JSON/esquema/podcasts inválidos.
- `podcastRepository`: caché fresca sin red, miss + guardado, refresco de caché caducada, fallback ante fallo de red, deduplicación concurrente y propagación sin caché.
- `normalizeText`, `filterPodcasts`, `usePodcastFilter`, `SearchBar` y `HomePage`: filtrado, contador y estado vacío.
- `NavigationIndicator`: visible durante una navegación con loader diferido y oculto al completarse.
- `PodcastCard`, `PodcastGrid` y `App`: enlaces, imágenes, autores, grid, data router y vista principal.
