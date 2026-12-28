# Podcaster — Prueba técnica Frontend Senior / Tech Lead (Inditex)

SPA para explorar los 100 podcasts musicales más populares de Apple, consultar el detalle de cada podcast y escuchar sus episodios con un reproductor nativo. Construida con React 19, TypeScript estricto y Webpack 5, sin librerías de UI ni datos mock en producción.

## Cómo revisarlo

Demo desplegada: <https://inditex-test.netlify.app/>

```bash
npm ci
npm run dev                       # desarrollo en http://localhost:3000 (assets sin minificar)
npm run build && npm run preview  # producción en http://localhost:4173 (assets minificados)
```

Modos:

- **Desarrollo:** Webpack sirve la app con `mode: 'development'`, estilos inyectados con `style-loader` y bundles legibles sin minificar.
- **Producción:** `npm run build` ejecuta el typecheck y genera en `dist/` bundles JS/CSS concatenados, minificados y con hash; `npm run preview` sirve `dist/` con fallback SPA para recargar rutas profundas.

Recorrido sugerido:

1. `/` — listado real de 100 podcasts, grid responsive y filtro inmediato por título o autor.
2. `/podcast/:podcastId` — sidebar con descripción y tabla de episodios con fecha y duración.
3. `/podcast/:podcastId/episode/:episodeId` — descripción HTML saneada y reproductor nativo.
4. Recargar en cualquier ruta profunda, navegar entre vistas y volver a `/` sin errores en consola.

## Stack

- **React 19** + **TypeScript** estricto
- **React Router DOM** con data router y URLs limpias (History API)
- **Webpack 5** para desarrollo y producción
- **CSS Modules** y variables CSS desde cero
- **Context API** y custom hooks
- **Vitest** + **Testing Library**
- **ESLint** + **Prettier**
- **DOMPurify** para el HTML de las descripciones

## Requisitos y scripts

- Node.js `>= 22.15.0` (recomendado `24`, ver `.nvmrc`)
- npm

| Script                  | Descripción                                    |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Desarrollo en `:3000` con assets sin minificar |
| `npm run build`         | Typecheck + build de producción en `dist/`     |
| `npm run preview`       | Sirve `dist/` en `:4173` con fallback SPA      |
| `npm run typecheck`     | Comprobación de tipos (`tsc --noEmit`)         |
| `npm run lint`          | ESLint sin warnings                            |
| `npm run format:check`  | Comprobación de formato con Prettier           |
| `npm test`              | Tests con Vitest                               |
| `npm run test:coverage` | Cobertura con umbrales                         |
| `npm run verify`        | Formato + lint + tipos + tests + build         |

## Calidad

`npm run verify` encadena toda la puerta de calidad y es lo que ejecuta GitHub Actions en cada push a `main` y en cada pull request.

`npm run test:coverage` exige umbrales del **90 %** en líneas, funciones, ramas y sentencias. Estado actual: 29 archivos, 90 tests, 99,64 % sentencias, 96,55 % ramas, 100 % funciones y 99,62 % líneas. Los tests mockean `fetch` y `localStorage`; no dependen de la red.

### Ejemplo de test

Los tests cubren utilidades puras, dominio, capas de aplicación, componentes por rol/nombre accesible y navegación de las tres vistas con `createMemoryRouter`. Ejemplo real de test de hook (`src/features/podcasts/hooks/usePodcastFilter.test.tsx`):

```ts
it('filters podcasts as the query changes', () => {
  const { result } = renderHook(() => usePodcastFilter(podcasts));

  expect(result.current.filteredPodcasts).toEqual(podcasts);

  act(() => {
    result.current.setQuery('song');
  });

  expect(result.current.filteredPodcasts).toEqual([podcasts[1]]);
});
```

## Funcionalidad y decisiones clave

- **Listado y filtro:** datos reales de Apple, filtro por título y autor en cada pulsación, contador accesible y estado vacío anunciado.
- **Detalle y episodio:** sidebar reutilizable, contador total de episodios (`trackCount` de Apple con fallback al listado), tabla semántica de episodios y resolución del episodio desde la caché del detalle sin peticiones extra.
- **Seguridad:** descripciones HTML interpretadas y saneadas con DOMPurify antes de `dangerouslySetInnerHTML`.
- **Audio:** `<audio controls>` nativo con `episodeUrl` y fallback a `previewUrl`; sin fuente no se renderiza un reproductor falso.
- **Navegación:** data router con loaders que resuelven datos vía repositorio e indicador de transición ligado a `useNavigation()`.
- **Errores:** solo en consola con mensaje y traza, según el enunciado; sin UI de error visible y con consola limpia en el happy path.

## Arquitectura

Organización por features y capas con dependencias unidireccionales:

```text
src/
  app/                 # shell, router, root loader e indicador de navegación
  pages/               # HomePage, PodcastDetailPage, EpisodePage
  features/podcasts/
    api/               # endpoints, DTOs y mapeo a dominio
    application/       # repositorio, caché, TTL y loaders
    context/           # catálogo de podcasts (Context API)
    domain/            # modelos y filtrado puro
    hooks/             # usePodcastFilter y lectores tipados de loaders
    components/        # cards, grid, search, sidebar, episodios, HTML y audio
  shared/
    components/        # PageLayout
    lib/               # httpClient, storage, sanitizeHtml, formatos, guards
  styles/              # tokens, reset y estilos globales
  test/                # setup, render y fixtures
```

- `domain/` no conoce React, DOM, router, `fetch` ni `localStorage`.
- `api/` solo conoce HTTP, DTOs y su mapeo a dominio.
- `application/` concentra repositorio, caché, deduplicación y loaders.
- Los componentes reciben props tipadas; nunca hacen `fetch` ni acceden a almacenamiento.
- `shared/` nunca importa `pages/` ni `features/`.
- Las props de cada componente viven en `<Componente>.types.ts` y los modelos en `domain/`.

**Por qué esta división de componentes:** los componentes presentacionales (`PodcastCard`, `PodcastGrid`, `SearchBar`, `PodcastSidebar`, `EpisodeList`, `HtmlDescription`, `AudioPlayer`) reciben props tipadas y solo renderizan; las páginas componen y conectan datos; los hooks encapsulan comportamiento reutilizable (`usePodcastFilter`, `usePodcastDetail`, `useEpisode`) y Context API comparte el catálogo entre rutas. Así cada pieza se testea de forma aislada, se reutiliza (la sidebar en detalle y episodio) y un cambio de diseño o de datos queda confinado a una capa.

## Datos, HTTP y caché

- **Listado:** `https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json`.
- **Detalle:** `https://itunes.apple.com/lookup?id={podcastId}&media=podcast&entity=podcastEpisode&limit=20`.
- **Proxy fallback:** `https://api.allorigins.win/raw?url={encodeURIComponent(url)}`.
- `httpClient` usa `fetch` nativo con `AbortController` y timeout de 10 s: intenta primero la API de Apple (responde con CORS y es más rápida) y recurre a AllOrigins como fallback si falla, ya que el proxy puede estar caído o lento.
- Los DTOs se validan con `unknown` y narrowing; `feed.entry` se normaliza de objeto a array y se elige la imagen de mayor tamaño.
- El lookup no incluye la descripción del podcast: el repositorio mezcla el `summary` del RSS por `collectionId`.
- Caché en `localStorage` con claves versionadas, envelope `{ schemaVersion, fetchedAt, data }` y TTL de 24 h.
- Las entradas corruptas o inválidas se descartan, las peticiones concurrentes se deduplican (incluido `React.StrictMode`) y la caché caducada actúa como fallback si falla la red.
- El acceso a `localStorage` está encapsulado en un adaptador seguro que degrada si lanza errores.
- **Mejoras de la caché:** evita peticiones repetidas durante 24 h, hace instantánea la vuelta a vistas ya visitadas (el episodio se resuelve desde la caché del detalle sin llamadas extra), deduplica peticiones concurrentes y mantiene la app usable con datos caducados si la red falla.

## UI y accesibilidad

- CSS propio con CSS Modules y tokens en `src/styles/tokens.css`; sin librerías de UI, CSS-in-JS ni iconos externos.
- Responsive en escritorio, tablet y móvil; textos largos sin desbordes y tabla adaptable.
- HTML semántico, enlaces reales para navegación, `alt` descriptivo y etiqueta accesible en el reproductor.
- Foco visible con `:focus-visible`, contraste ajustado y animaciones desactivadas con `prefers-reduced-motion`.

## Trade-offs principales

| Decisión                            | Motivo                                                                                                     | Coste asumido                                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Data router con loaders             | Datos antes de pintar, URLs limpias e indicador con `useNavigation()`.                                     | Acoplamiento a rutas y `createMemoryRouter` en tests.                                |
| Context API + hooks                 | El estado compartido es acotado; no justifica un store externo.                                            | Escalado manual si crece la app.                                                     |
| Caché con TTL y deduplicación       | Persistencia sin backend y resiliencia ante fallos de red.                                                 | Datos locales por navegador y posible obsolescencia con caché caducada.              |
| Apple directo + AllOrigins fallback | Apple responde con CORS y es más rápido; AllOrigins queda como respaldo porque a veces está caído o lento. | Petición fallida extra cuando se activa el fallback y dependencia puntual del proxy. |
| Webpack 5                           | Requisito de entorno y control explícito del build.                                                        | Configuración manual de loaders y plugins.                                           |
| DOMPurify y `<audio>` nativo        | Seguridad en HTML externo y reproductor sin dependencias.                                                  | Una dependencia pequeña y apariencia ligada al navegador.                            |
| SPA sin SSR                         | El enunciado pide navegación en cliente y no hay requisito SEO.                                            | Sin HTML prerenderizado para buscadores o redes sociales.                            |

## Despliegue y releases

- `netlify.toml` deja el proyecto listo para desplegar en Netlify: ejecuta `npm run build`, publica `dist/` y reescribe todas las rutas a `index.html` para deep links. Sitio publicado en <https://inditex-test.netlify.app/>.
- `npm run release:patch|minor|major` valida árbol limpio y `main` sincronizada, ejecuta `verify`, actualiza la versión, crea commit y tag anotado y publica main + tag atómicamente.
- Historial etiquetado: `v0.1.0` (entorno base), `v0.2.0` (home con mock), `v0.3.0` (home real, filtro, indicador, caché y detalle) y `v0.4.0` (detalle de episodio reproducible). El repositorio queda listo para etiquetar la entrega final como `v1.0.0` con `npm run release:major`.
