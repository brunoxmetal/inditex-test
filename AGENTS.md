# AGENTS.md — Guía de ingeniería para agentes de IA

Este documento define cómo colaborar en este repositorio. Si una instrucción puntual entra en conflicto con estas reglas, detente y pide confirmación antes de cambiar alcance, arquitectura o calidad.

## Contexto

SPA de podcasts musicales construida con React 19, TypeScript estricto y Webpack 5. Debe ofrecer tres vistas con URLs limpias:

- `/` — listado de los 100 podcasts más populares con filtro inmediato.
- `/podcast/:podcastId` — detalle del podcast y sus episodios.
- `/podcast/:podcastId/episode/:episodeId` — detalle del episodio con reproductor nativo.

## Forma de trabajo

1. Lee solo el contexto necesario y presenta un plan breve antes de cambios relevantes.
2. Haz cambios pequeños, completos y revisables. Evita refactors oportunistas.
3. Verifica cada cambio con los comandos del proyecto. No afirmes que algo funciona sin evidencia.
4. No añadas dependencias sin justificar la alternativa nativa y el impacto en el bundle.
5. No hagas `git commit`, `git push` ni `git tag` sin petición explícita.
6. Si un comando falla, corrige la causa raíz y vuelve a ejecutarlo. No silencies errores con `any`, `@ts-ignore`, `@ts-expect-error` o reglas desactivadas.
7. Al terminar, resume cambios, comandos ejecutados, decisiones tomadas y siguientes pasos.

## Stack y comandos

- React 19 + TypeScript estricto
- React Router DOM con History API
- Webpack 5 para desarrollo y producción
- CSS Modules + variables CSS
- Context API + custom hooks
- Vitest + Testing Library
- ESLint + Prettier
- DOMPurify para HTML externo

```bash
npm run dev            # desarrollo en http://localhost:3000, assets sin minificar
npm run build          # typecheck + build de producción minificado y hasheado
npm run preview        # sirve dist/ en http://localhost:4173 con fallback SPA
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint sin warnings
npm run format:check   # comprobación de formato
npm test               # Vitest
npm run test:coverage  # cobertura
npm run verify         # formato + lint + tipos + tests + build
```

## Arquitectura

Organización por features y capas unidireccionales:

```text
src/
  app/            # composición, router, providers y layout
  pages/          # vistas de ruta y composición
  features/
    podcasts/
      api/        # endpoints, DTOs y cliente HTTP
      domain/     # modelos y mappers TypeScript puros
      application/# repositorio, caché, loaders y casos de uso
      context/    # Context API
      hooks/      # custom hooks
      components/ # componentes de la feature
  shared/         # componentes, hooks, utilidades y estilos reutilizables
  test/           # setup y fixtures
```

Reglas:

- `domain/` no importa React, DOM, router, `fetch` ni `localStorage`.
- `api/` solo conoce HTTP, DTOs y mapeo a dominio.
- Los componentes presentacionales no hacen `fetch` ni acceden a `localStorage`.
- `shared/` nunca importa `pages/` ni `features/`.
- Los loaders de React Router resuelven datos a través del repositorio.
- El estado compartido se gestiona con Context API; el estado local pertenece al componente o hook que lo posee.

## Datos, API y caché

- Lista: `https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json`
- Detalle: `https://itunes.apple.com/lookup?id={podcastId}&media=podcast&entity=podcastEpisode&limit=20`
- Proxy: `https://api.allorigins.win/raw?url={encodeURIComponent(url)}`

Directrices:

- Normaliza `feed.entry` a array: Apple puede devolver un objeto cuando solo hay un resultado.
- Mapea siempre DTOs externos a modelos de dominio; no propagues respuestas crudas por la aplicación.
- El detalle del podcast debe combinar los datos de `lookup` con la descripción (`summary`) del listado RSS, ya que `lookup` no la incluye.
- Caché en `localStorage` con claves versionadas, `fetchedAt` y TTL de 24 horas.
- Valida el contenido de la caché; si está corrupto o no cumple el esquema, descártalo y vuelve a solicitar.
- Deduplica peticiones concurrentes y evita dobles llamadas en `React.StrictMode`.
- Usa `fetch` nativo con `AbortController`. Intenta el endpoint directo y usa AllOrigins como fallback configurable.
- Los componentes nunca conocen las URLs externas ni el transporte HTTP.

## UI y CSS

- CSS propio desde cero, con CSS Modules y variables CSS en `src/styles/tokens.css`.
- Sin Tailwind, Bootstrap, Material UI, Ant Design, CSS-in-JS ni librerías de iconos.
- Maquetación responsive real: escritorio, tablet y móvil.
- HTML semántico, enlaces para navegación, botones para acciones, foco visible, `alt` descriptivo y etiquetas accesibles.
- El diseño debe ser fiel a las referencias visuales del proyecto.
- El indicador de navegación debe aparecer en la esquina superior derecha en cada navegación cliente y desaparecer al completarse la vista.
- Las descripciones HTML de episodios se muestran interpretadas, pero siempre saneadas con DOMPurify antes de `dangerouslySetInnerHTML`.
- Sin gestión de errores visible: los errores se registran únicamente en consola con mensaje y traza. El happy path debe dejar la consola limpia.

## TypeScript y calidad

- Cada componente con props declara sus tipos en `<Componente>.types.ts` junto al componente; los modelos de dominio viven en `domain/`.
- Prohibido `any`; usa `unknown` y narrowing en las fronteras.
- Respeta `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` y `verbatimModuleSyntax`.
- Prefiere uniones de literales y `as const` frente a `enum`.
- Usa `console.error` solo para errores que deban reportarse; evita `console.log` en `src`.
- No uses `useEffect` para calcular estado derivado; usa render o `useMemo` cuando esté justificado.
- Los hooks de datos deben cancelar suscripciones o peticiones al desmontarse.

## Clean code y reutilización

- Antes de escribir lógica nueva, busca helpers, constantes y tipos ya existentes en `shared/` y en la propia feature; no dupliques lo que ya está resuelto.
- Un helper compartido vive en `shared/` si lo usan dos o más features o es infraestructura común; si es específico de una feature, mantenlo dentro de ella.
- Reutiliza siempre las utilidades únicas del proyecto para formato de fecha/duración, sanitización, acceso a `localStorage`, cliente HTTP, mappers y constantes de rutas. No crees variantes locales.
- Evita abstracciones prematuras: no envuelvas una línea en un helper ni crees utilidades de un solo uso sin una responsabilidad clara.
- Funciones pequeñas con responsabilidad única, nombres descriptivos y sin abreviaturas opacas; usa early returns para evitar anidamiento profundo.
- Sin números mágicos ni cadenas repetidas: extráelos a constantes con nombre y `as const`.
- Sin código muerto, imports sin usar, exports innecesarios ni código comentado; los comentarios explican el porqué, no el qué.
- Mantén una única fuente de verdad para tipos, constantes y reglas de negocio; si cambia, debe cambiar en un solo sitio.
- Los componentes presentacionales se mantienen pequeños; extrae subcomponentes o hooks cuando asuman más de una responsabilidad.
- En tests, reutiliza fixtures, factories y helpers de `src/test/` en lugar de repetir datos o montajes.

## Tests y Definition of Done

- Mockea `fetch` y `localStorage`; los tests no deben depender de red.
- Cubre mappers, filtrado, formato de fecha/duración, TTL de caché, sanitización de HTML y navegación entre vistas.
- Consulta por rol, nombre accesible o texto antes de usar `data-testid`.
- Un cambio está terminado cuando:
  - `npm run verify` pasa en verde y sin warnings;
  - el comportamiento nuevo tiene tests relevantes;
  - la consola está limpia en el happy path;
  - la UI es accesible y responsive;
  - la documentación se actualiza si cambian comandos, arquitectura o decisiones.

## Git

- Ramas: `feat/<scope>`, `fix/<scope>`, `test/<scope>`, `docs/<scope>`, `chore/<scope>`.
- Commits atómicos con Conventional Commits en inglés.
- Un commit debe ser coherente y verificable. No mezcles refactor, feature y configuración sin relación.
- No reescribas historia publicada ni hagas force-push sin petición expresa.

## Límites

- No uses `HashRouter` ni navegación con `#`.
- No añadas Redux, Zustand, MobX ni librerías equivalentes: el estado compartido se gestiona con Context API.
- No añadas SSR o Next.js sin petición explícita.
- No introduzcas datos hardcodeados de podcasts ni mocks en producción.
- No crees archivos temporales de planificación: la documentación vive en `README.md` y este archivo.
