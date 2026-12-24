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

- Layout con cabecera y enlace `Podcaster` a `/`.
- Vista principal `/` con grid responsive de podcasts (4 → 2 → 1 columnas).
- `PodcastCard` con portada circular que sobresale de la card, título en mayúsculas y `Author: ...`; la altura de cada card se adapta a su contenido.
- Tokens CSS, CSS Modules y componentes propios desde cero, sin librerías de UI.
- Convención de tipos: las props de cada componente viven en `<Componente>.types.ts` y los modelos de dominio en `domain/`.
- Tests de card, grid, home y cabecera con Vitest + Testing Library.

Pendiente según el plan de hitos:

- Filtro inmediato y contador sobre el mock.
- Integración con Apple y caché de 24 h (eliminando el mock temporal).
- Detalle de podcast, detalle de episodio, reproductor y documentación final.

### Arquitectura actual

```text
src/
  app/                              # shell, cabecera y rutas
  pages/HomePage/                   # composición de la vista principal
  features/podcasts/
    domain/podcast.ts               # modelo Podcast (TypeScript puro)
    components/PodcastCard/         # componente + CSS Module + types + test
    components/PodcastGrid/         # grid responsive + types + test
    mocks/podcasts.ts               # mock TEMPORAL de la UI
  styles/                           # tokens, reset y estilos globales
  test/fixtures/                    # fixtures y factories reutilizables
```

- `domain/` no conoce React, DOM, router ni almacenamiento.
- Los componentes presentacionales reciben props tipadas, no hacen `fetch` ni acceden a `localStorage`.
- `pages/` compone componentes y, más adelante, hooks de datos/Context.
- `shared/`, `api/` y `application/` se incorporarán con la integración de datos según el plan.

### Estrategia mock-first

Para validar el diseño antes de conectar servicios externos, `src/features/podcasts/mocks/podcasts.ts` contiene los **8 primeros podcasts reales** extraídos del feed de Apple, incluidas sus imágenes reales.

- Es un mock **temporal** limitado a la UI.
- Se eliminará en el commit de integración con la API real y la caché.
- Los tests no dependen de red ni de este mock: usan fixtures de `src/test/fixtures/`.
- La aplicación final no contendrá datos hardcodeados de podcasts ni mocks en producción.

### UI, CSS y accesibilidad

- CSS propio con CSS Modules y variables en `src/styles/tokens.css`.
- Paleta, tipografía, espaciados, radios y sombras centralizados en tokens.
- Grid de 4 columnas en escritorio, 2 en tablet y 1 en móvil.
- HTML semántico: `header`, `nav` implícito por enlaces, `main`, `ul`/`li`, `article`; enlaces reales para navegación e imágenes con `alt` descriptivo.
- Foco visible heredado de `global.css` y sin gestión visible de errores.

### Tests

`npm test` ejecuta Vitest con Testing Library. Cobertura actual de este hito:

- `PodcastCard`: enlace al detalle, imagen y autor.
- `PodcastGrid`: lista, número de items y enlaces.
- `HomePage`: renderizado del mock en la región principal.
- `App`: cabecera y vista principal.
