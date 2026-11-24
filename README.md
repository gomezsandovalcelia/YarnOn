# YarnOn

Red social de crochet con React, una API Node/Express y MongoDB Atlas. Las cuentas, perfiles, publicaciones, comentarios, favoritos y recientes se guardan en Atlas. Cada cuenta nueva empieza sin publicaciones propias.

## Arranque local

Requiere Node 24 o posterior y un usuario de Atlas con permisos de lectura/escritura y creación de índices sobre la base configurada. La IP del servidor debe estar permitida en Atlas.

1. Ejecuta `npm install`.
2. Copia `.env.example` a `.env` si todavía no existe y rellena `MONGODB_URI` y `MONGODB_DB`. Codifica los caracteres especiales de la contraseña dentro de la URI. Nunca uses variables `VITE_` para secretos.
3. Ejecuta `npm run db:check` para comprobar la conexión sin modificar documentos.
4. Ejecuta `npm run dev`. Arranca la API en `127.0.0.1:3001` y Vite en el puerto 5173. Usa una sola dirección de navegador, por ejemplo `http://127.0.0.1:5173`; localhost y 127.0.0.1 tienen cookies distintas.

En PowerShell, si la política de scripts impide ejecutar `npm`, utiliza `npm.cmd`.

- `/`: landing.
- `/app/registro`: crear una cuenta con nombre, alias, correo y contraseña.
- `/app/login`: iniciar sesión.
- `/app/perfil/ajustes`: editar el perfil, cambiar contraseña y cerrar sesión.

Para ejecutar los procesos por separado: `npm run dev:server` y `npm run dev:client`. No los ejecutes a la vez que `npm run dev`, porque utilizan los mismos puertos.

## Cuentas y datos

- El servidor valida los formularios y los permisos de cada operación. Correo y alias normalizados tienen índices únicos. La propiedad del contenido usa un identificador estable.
- Las contraseñas se derivan con scrypt y sal aleatoria. No se guardan en texto plano ni se devuelven al navegador.
- Las sesiones duran siete días y se guardan en Atlas con un índice TTL. La cookie es HttpOnly y SameSite=Lax; en producción también Secure. La base conserva únicamente el hash del token. Cambiar contraseña revoca las demás sesiones y renueva la actual. Cerrar sesión revoca la cookie en el servidor.
- Las mutaciones requieren JSON, una cabecera propia y un origen permitido. Hay límites de solicitudes y de intentos de autenticación; estos contadores son locales al proceso, por lo que una futura instalación con varias réplicas necesitará un almacén compartido.
- Las publicaciones propias se editan, eliminan y restauran desde el servidor. El borrado es lógico y las oculta de las consultas. «Deshacer» está disponible en el perfil hasta recargar o salir. Los comentarios se atribuyen al usuario autenticado.
- La app no importa el perfil ni las publicaciones ficticias del antiguo `localStorage`. Ese almacenamiento anterior no se borra; queda separado de las cuentas reales.

## Límites de esta entrega

- No hay todavía verificación de correo ni recuperación de contraseña por correo: requieren configurar un proveedor de envío. El correo sirve para iniciar sesión, pero su propiedad no está verificada.
- Las imágenes se reducen en el navegador y se guardan como datos de imagen limitados en Atlas. Para más volumen conviene migrarlas a un almacenamiento de objetos; la consulta inicial carga las publicaciones completas y aún no tiene paginación.
- Las publicaciones admiten enlaces de YouTube (incluidos enlaces cortos y Shorts), con reproductor y enlace para abrir el vídeo en YouTube. La disponibilidad y la reproducción integrada dependen del vídeo y su autor.
- Se pueden adjuntar hasta 3 patrones PDF, PNG, JPG o WebP de 3 MB cada uno. Se guardan como binarios dentro de la publicación en Atlas; la consulta inicial devuelve solo sus metadatos. La descarga exige sesión y una publicación visible. Al editar se pueden conservar, sustituir o quitar; no se sube nada hasta guardar. Estos límites mantienen los documentos por debajo del máximo de MongoDB. Los nombres de adjuntos históricos de la demo no equivalen a archivos descargables.
- No se suben vídeos directamente, no se envían correos ni se cobran pagos.
- Las actualizaciones de otras personas aparecen al recargar; no hay sincronización en tiempo real.

## Comprobaciones

- `npm run build`: TypeScript y compilación del cliente.
- `npm run test:server`: pruebas de integración sobre Atlas. Crean colecciones con un prefijo aleatorio `test_...` en la base configurada y eliminan únicamente esas colecciones al terminar. Cubren unicidad, validación, permisos entre dos cuentas, origen de solicitudes, persistencia, cambio de contraseña, caducidad, logout y límites de intentos. Necesitan permisos para crear y eliminar esas colecciones temporales.
- `npm run db:check`: conexión y lectura de `users`, sin modificar datos.

## Producción

Ejecuta `npm run build`, configura `NODE_ENV=production` y `APP_ORIGIN=https://tu-dominio` y arranca con `npm start`. La API sirve también `dist/`. Sitúa el proceso tras un proxy HTTPS; no expongas la app de producción por HTTP. La URI de Atlas permanece exclusivamente en el servidor. No se ha desplegado esta entrega.

El proyecto usa CSS propio y los tokens de `src/styles/tokens.css`. El arrastre de ratón está en `src/hooks/useDragScroll.ts`: umbral de 5 píxeles e inercia con `requestAnimationFrame`. En dispositivos táctiles se usa el scroll nativo.
