# YarnOn: guía del repositorio

Red social de crochet basada en el diseño de Figma. La interfaz y los comentarios están en español. Desde la segunda fase hay cuentas reales y una API conectada a MongoDB Atlas; no tratar el login como una demo.

## Comandos

- `npm run dev`: arranca API y Vite; Node 24 o posterior.
- `npm run build`: comprobación TypeScript y build de Vite.
- `npm run test:server`: pruebas de integración en colecciones temporales de Atlas que se limpian al terminar.
- `npm run test:seed` y `npm run test:base`: datos de ejemplo y proyectos básicos con una base simulada, sin conectar a Atlas.
- `npm run db:check`: comprueba conexión y lectura, sin modificar datos.
- En PowerShell puede ser necesario usar `npm.cmd`.

## Arquitectura

- `server/app.mjs`: API Express, validación, sesiones, perfiles, publicaciones e interacciones. Los permisos se comprueban en el servidor por id, nunca por alias.
- `server/security.mjs`: derivación de contraseñas con scrypt y hash de tokens de sesión.
- `server/index.mjs`: conexión a Atlas y arranque; en producción sirve también `dist` y requiere `APP_ORIGIN` HTTPS.
- `src/data/AuthContext.tsx`: estado de sesión, registro, login, perfil, contraseña y logout. `RequireAuth` protege las pantallas privadas.
- `src/data/PostsContext.tsx`: datos obtenidos por API para la cuenta activa. Se desmonta al salir o cambiar de cuenta. No escribir datos reales en el antiguo almacenamiento local de demo.
- `src/data/api.ts`: peticiones al mismo origen con cookies HttpOnly, tiempo límite y gestión de errores. Envía `X-Yarnon-User` con la cuenta de la pantalla: si la sesión del navegador ya es de otra, el servidor responde 409 (`ACCOUNT_CHANGED`) sin ejecutar nada.
- `src/components/SessionDialog.tsx`: sesión caducada o cambiada, encima de la pantalla y sin desmontarla, para no perder lo escrito.
- `src/hooks/useScrollMemory.ts`, `useGoBack.ts` y `useRouteAnnounce.ts`: scroll al volver, flechas en accesos directos, y título y foco al cambiar de pantalla.
- `server/images.mjs`: validación y firma de imágenes. Los avatares propios se sirven en `/api/users/:id/avatar`; nunca como data URL en `/api/state`.
- `src/data/demo.ts`: tipos, etiquetas y datos históricos de ejemplo; no es la fuente de cuentas reales.
- `src/App.tsx`: rutas bajo `/app` dentro de `AppFrame`; `/` es la landing. Las pantallas privadas van en `TabsLayout`, con `MainNav` (cápsula inferior o barra lateral).
- `src/hooks/useMediaQuery.ts`: puntos de corte. Menos de 600 px, móvil (diseño de Figma); 600-899, tableta; desde 900, escritorio con barra lateral. Usar los mismos valores en los `@media`, y el hook solo si cambia el contenido y no únicamente el estilo.
- `src/features/posts/ProjectGrid.tsx`: cuadrícula de proyectos desde 600 px (Buscar, Guardados y «Más proyectos»); los perfiles usan `src/screens/profile/ProfileCard.tsx`, la misma tarjeta para proyectos y versiones. En Inicio son las mismas tarjetas `PostContent` del móvil, en columnas (`Home.css`); con ratón, `FeedCard` las despliega sobre la vecina con la foto entera y todas las etiquetas.
- `src/data/stitches.ts` y `src/features/patterns`: textos y dibujos SVG de «Cómo leer patrones» (`/app/patrones`). Rayitas del palo: medio 0, alto 1, doble 2, triple 3.
- `scripts/base-projects.mjs`: los 30 proyectos básicos de `@yarnon` (carga con `db:seed:base`). Su patrón escrito (`post.pattern`) se muestra con `src/features/patterns/PatternSteps.tsx`; los usuarios no pueden enviarlo. Imágenes en `public/proyectos`, generadas en `design/proyectos-base`.
- `server/results.mjs`, `src/data/results.ts` y `src/features/results`: «Así les ha quedado», la foto de quien hace el proyecto de otra persona (colección `results`, una por persona y proyecto). Título, descripción y autoría se leen siempre del original; si se borra, queda solo su nombre. No van en `/api/state`: se piden por páginas y cada foto por su URL.
- `src/screens/profile/UserProfile.tsx` (`/app/usuario/:id`): perfil público. Para enlazar a una persona, usar `src/components/UserLink.tsx`.
- `src/features/posts/tagParams.ts`: los filtros de Inicio y Buscar viven en la URL. En Inicio, conservarlos al cambiar otros parámetros (comentarios).
- `src/screens`, `src/features/posts`, `src/components`: pantallas, funciones compartidas y componentes con CSS propio.
- `src/styles/tokens.css`: colores y tamaños del diseño; usar estos tokens.
- `src/hooks/useDragScroll.ts`: arrastre de ratón e inercia por debajo de 900 px. En táctil y en escritorio se usa scroll nativo.
- `src/hooks/useUnsavedChanges.ts`: protección de formularios; marcar como guardado solo después de que la API confirme la operación.

## Credenciales y verificaciones

`.env` contiene la conexión privada a Atlas y está excluido de Git. Nunca imprimirlo, incluirlo en el cliente o usar variables `VITE_` para secretos. `.env.example` contiene solo ejemplos.

Las pruebas de servidor crean colecciones con prefijo aleatorio `test_...`; su limpieza debe limitarse estrictamente a esas colecciones. No borrar datos de usuarios para verificar una función.

Ver `README.md` para arranque, límites actuales y despliegue. Los patrones PDF/imagen se guardan como binarios limitados dentro de la publicación; nunca devolver sus datos en `/api/state`. Los enlaces de YouTube se validan con `shared/youtube.mjs`. La subida directa de vídeos y la recuperación/verificación por correo siguen pendientes.
