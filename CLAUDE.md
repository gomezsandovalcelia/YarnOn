# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

YarnOn es una red social de crochet. Este repo es **solo una demo** del diseño de Figma (archivo `5qqYmGjwEdD6yrcCVTVQYN`, accesible vía el MCP de Figma en [.mcp.json](.mcp.json)): no se publica, no hay backend ni autenticación real, y hay un único perfil de demo (`currentUser`, @crochet_for_living). La UI, las rutas y los comentarios del código están en español; mantén ese idioma.

## Comandos

- `npm run dev` — servidor de desarrollo (Vite)
- `npm run build` — comprobación de tipos (`tsc --noEmit`) + build a `dist/`
- `npm run preview` — sirve el build

No hay tests ni linter configurados; `npm run build` es la verificación.

## Arquitectura

Vite + React 19 + TypeScript + react-router-dom 7, CSS plano (sin framework).

- **Rutas** ([src/App.tsx](src/App.tsx)): las pantallas de la app viven bajo `/app/*` dentro de `PhoneFrame`, que en escritorio pinta un marco de móvil escalado al tamaño del frame de Figma (402×874) y en móvil ocupa toda la pantalla. `/` redirige a `/app/onboarding` de momento; ahí irá la landing. `/app/proximamente` (`ComingSoon`) es el destino provisional para pantallas aún no diseñadas.
- **Datos** ([src/data/demo.ts](src/data/demo.ts)): todo es mock local — usuarios, publicaciones (feed, propias, explorar), comentarios, guardados/recientes iniciales y las opciones de etiquetas (`tagOptions`: nivel, material, grosor, aguja, del UI Kit → Badges). Las imágenes se importan como módulos desde `src/assets/`.
- **Estado** ([src/data/PostsContext.tsx](src/data/PostsContext.tsx)): `PostsProvider`/`usePosts()` es la única fuente de estado mutable. Nunca modifica `demo.ts`: guarda *deltas* (likes, guardados, recientes, comentarios añadidos, ediciones por id, publicaciones creadas) y los combina con los datos base al leer (`resolve`). El estado se persiste en `localStorage` (`yarnon-demo-posts`); las imágenes subidas se reducen a 1080 px en [src/utils/image.ts](src/utils/image.ts) para que quepan. Las publicaciones creadas aparecen primero en el feed y en el perfil.
- **Organización**: `src/screens/<área>/` (una pantalla por ruta), `src/features/posts/` (piezas compartidas entre pantallas de publicaciones: formulario de proyecto, filtros, grid, comentarios), `src/components/` (componentes base del UI Kit). Cada componente lleva su `.css` al lado, con clases estilo BEM (`post-grid__card`).
- **Estilos**: los tokens de Figma (colores con nombres en español como `--morado-oscuro`, fuente, radios, tamaño de pantalla) están en [src/styles/tokens.css](src/styles/tokens.css); clases tipográficas globales (`text-h1`, `text-title`, `text-body`…) en [src/styles/global.css](src/styles/global.css). Usa siempre los tokens en vez de valores sueltos.
- **Búsqueda** ([src/utils/search.ts](src/utils/search.ts)): búsqueda local por tokens normalizados (sin tildes, stopwords en español, sinónimos ad hoc) más filtros por etiquetas.
- `useDragScroll` permite desplazar con arrastre de ratón dentro del marco de móvil en escritorio.

## Flujo de trabajo con Figma

El usuario pasa pantallas como enlaces a nodos de Figma, normalmente por lotes. Reproduce fielmente el diseño (encuadres de fotos incluidos: `imagePosition`/`cardPosition` en los posts). La página UI Kit (nodo `7:105`) contiene las variantes de componentes (estados de like/guardar al pulsar, lista de badges).
