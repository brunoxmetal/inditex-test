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

Las decisiones de arquitectura, componentes, estrategia de caché, transporte HTTP y trade-offs se documentarán en este README a medida que se implementen las vistas. Las reglas de trabajo, arquitectura objetivo y criterios de aceptación para agentes de IA están en [AGENTS.md](./AGENTS.md).
