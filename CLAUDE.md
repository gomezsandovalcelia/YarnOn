# YarnOn: guía del repositorio

Red social de crochet basada en el diseño de Figma. La interfaz y los comentarios están en español. Desde la segunda fase hay cuentas reales y una API conectada a MongoDB Atlas; no tratar el login como una demo.

## Comandos

- `npm run dev`: arranca API y Vite; Node 24 o posterior.
- `npm run build`: comprobación TypeScript y build de Vite.
- `npm run test:server`: pruebas de integración en colecciones temporales de Atlas que se limpian al terminar.
- `npm run db:check`: comprueba conexión y lectura, sin modificar datos.
- En PowerShell puede ser necesario usar `npm.cmd`.

## Arquitectura

- `server/app.mjs`: API Express, validación, sesiones, perfiles, publicaciones e interacciones. Los permisos se comprueban en el servidor por id, nunca por alias.
- `server/security.mjs`: derivación de contraseñas con scrypt y hash de tokens de sesión.
- `server/index.mjs`: conexión a Atlas y arranque; en producción sirve también `dist` y requiere `APP_ORIGIN` HTTPS.
- `src/data/AuthContext.tsx`: estado de sesión, registro, login, perfil, contraseña y logout. `RequireAuth` protege las pantallas privadas.
- `src/data/PostsContext.tsx`: datos obtenidos por API para la cuenta activa. Se desmonta al salir o cambiar de cuenta. No escribir datos reales en el antiguo almacenamiento local de demo.
- `src/data/api.ts`: peticiones al mismo origen con cookies HttpOnly y gestión de errores.
- `src/data/demo.ts`: tipos, etiquetas y datos históricos de ejemplo; no es la fuente de cuentas reales.
- `src/App.tsx`: rutas bajo `/app` dentro de `PhoneFrame`; `/` es la landing.
- `src/screens`, `src/features/posts`, `src/components`: pantallas, funciones compartidas y componentes con CSS propio.
- `src/styles/tokens.css`: colores y tamaños del diseño; usar estos tokens.
- `src/hooks/useDragScroll.ts`: arrastre de ratón e inercia. En táctil se usa scroll nativo.
- `src/hooks/useUnsavedChanges.ts`: protección de formularios; marcar como guardado solo después de que la API confirme la operación.

## Credenciales y verificaciones

`.env` contiene la conexión privada a Atlas y está excluido de Git. Nunca imprimirlo, incluirlo en el cliente o usar variables `VITE_` para secretos. `.env.example` contiene solo ejemplos.

Las pruebas de servidor crean colecciones con prefijo aleatorio `test_...`; su limpieza debe limitarse estrictamente a esas colecciones. No borrar datos de usuarios para verificar una función.

Ver `README.md` para arranque, límites actuales y despliegue. Los patrones PDF/imagen se guardan como binarios limitados dentro de la publicación; nunca devolver sus datos en `/api/state`. Los enlaces de YouTube se validan con `shared/youtube.mjs`. La subida directa de vídeos y la recuperación/verificación por correo siguen pendientes.
