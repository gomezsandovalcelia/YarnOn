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
- `/app/patrones`: guía para leer patrones (puntos y abreviaturas, diagramas y patrones escritos).
- `/app/perfil/ajustes`: editar el perfil, cambiar contraseña y cerrar sesión.

Para ejecutar los procesos por separado: `npm run dev:server` y `npm run dev:client`. No los ejecutes a la vez que `npm run dev`, porque utilizan los mismos puertos.

## Cuentas y datos

- El servidor valida los formularios y los permisos de cada operación. Correo y alias normalizados tienen índices únicos. La propiedad del contenido usa un identificador estable.
- Las contraseñas se derivan con scrypt y sal aleatoria. No se guardan en texto plano ni se devuelven al navegador.
- Las sesiones duran siete días y se guardan en Atlas con un índice TTL. La cookie es HttpOnly y SameSite=Lax; en producción también Secure. La base conserva únicamente el hash del token. Cambiar contraseña revoca las demás sesiones y renueva la actual. Cerrar sesión revoca la cookie en el servidor.
- Las mutaciones requieren JSON, una cabecera propia y un origen permitido. Hay límites de solicitudes y de intentos de autenticación; estos contadores son locales al proceso, por lo que una futura instalación con varias réplicas necesitará un almacén compartido.
- Las publicaciones propias se editan, eliminan y restauran desde el servidor. El borrado es lógico y las oculta de las consultas. «Deshacer» está disponible en el perfil hasta recargar o salir. Los comentarios se atribuyen al usuario autenticado.
- La app no importa el perfil ni las publicaciones ficticias del antiguo `localStorage`. Ese almacenamiento anterior no se borra; queda separado de las cuentas reales.

## «Así les ha quedado»

Quien hace el proyecto de otra persona puede compartir su foto, con una nota opcional, desde la publicación original («Yo también lo he hecho»). Aparece en la galería de esa publicación y en el perfil de quien la hizo, junto a sus proyectos y por fecha, con la marca «Mi versión», el título y la descripción del original, «Proyecto de @alias» y un enlace a él.

- Una foto por persona y proyecto, y nunca en los propios. Quien la sube puede editarla o eliminarla; eliminarla es definitivo.
- Quien publicó el proyecto puede quitar una foto de su galería y volver a mostrarla. Sigue en el perfil de quien la hizo, y borrarla y subirla otra vez no la devuelve a la galería.
- Si se borra el proyecto, la foto se conserva en el perfil con su título y el aviso de que el original ya no está disponible.
- Se guardan en la colección `results` y se cargan por páginas de 24 al abrir una publicación o un perfil. Cada foto se sirve por separado y exige sesión.
- Los nombres y avatares llevan al perfil público (`/app/usuario/:id`), sin correo ni guardados.

## Dudas

Cualquier persona con cuenta puede preguntar en el proyecto de otra («Preguntar una duda») y, si hay patrón escrito, indicar el paso. Las dudas son públicas: todo el mundo puede leerlas y responderlas, y las respuestas de quien publicó el proyecto llevan «Autor/a». Los comentarios siguen igual.

- **Preferencia:** en Ajustes, «Acepto dudas en mis proyectos», activada por defecto. Al desactivarla no se puede preguntar ni responder en sus proyectos; lo anterior se sigue leyendo. Se comprueba en el servidor.
- **Mis dudas** (`/app/perfil/dudas`): las recibidas y las hechas. Perfil indica cuántas tienen novedades, calculado al abrirlo.
- **Permisos:** quien preguntó la marca como resuelta. Cada persona borra lo suyo y quien publicó el proyecto puede borrar las dudas y respuestas que haya en él. Borrar es definitivo, y una duda se lleva sus respuestas. Si se borra el proyecto dejan de verse, y vuelven al restaurarlo.
- **Límites:** 1000 caracteres por duda, 2000 por respuesta y 200 respuestas por duda (`shared/questions.mjs`); 20 dudas y 60 respuestas por hora y cuenta, contadas en memoria como los demás límites.
- Del paso se guarda una copia, así que la duda se entiende aunque el patrón cambie. Se guardan en `questions` y `answers` y se piden por páginas, nunca en `/api/state`.
- No hay conversaciones privadas: antes harían falta bloqueo, denuncias y moderación.

## Notificaciones

Avisan de lo que hacen otras personas: una duda, un comentario o una foto de «Así les ha quedado» en tus proyectos, y las respuestas en tus dudas o en las de tus proyectos. En escritorio se abren en un panel desde la barra lateral; en móvil y tableta, con la campana de Inicio (`/app/notificaciones`).

- No se guardan aparte: se leen de los comentarios, resultados, dudas y respuestas, así que lo que se borra u oculta deja de salir. Incluyen lo anterior a esta función. De cada cuenta se guarda solo hasta cuándo las ha visto (`notificationsSeenAt`) y, en la colección `archived`, las que ha archivado.
- El número se actualiza cada minuto con la app a la vista y al volver a ella. Al abrir la lista se dan por vistas.
- No hay avisos por correo ni del sistema, ni se pueden elegir por tipos.

## Proyectos básicos de YarnOn

30 proyectos sencillos con su patrón escrito, publicados por la cuenta oficial `@yarnon`, para que la app no empiece vacía. Los textos están en `scripts/base-projects.mjs` y las imágenes en `public/proyectos/<key>.webp`.

- `npm run db:seed:base`: vista previa local, sin conectar a Atlas.
- `npm run db:seed:base -- --apply`: los carga en la base de `.env`. Al repetirlo se actualizan los textos, sin duplicar nada ni perder comentarios o guardados.
- `npm run db:seed:base -- --hide` y `-- --show`: los oculta o los vuelve a mostrar.
- `npm run test:base`: comprueba los datos y la carga sin conectar a Atlas.

Tienen una fecha fija anterior, así que en Inicio lo que publica la comunidad sale siempre antes. La contraseña de `@yarnon` es aleatoria y no se guarda: nadie puede entrar con ella. Para usar una foto real basta con sustituir el archivo de `public/proyectos`. Las ilustraciones se generan con `node design/proyectos-base/generar.mjs [key…]` (necesita Chrome o Edge y sobrescribe esos archivos).

## Datos de ejemplo para el feed

El comando `npm run db:seed:demo` muestra una vista previa local de 4 usuarios ficticios y 7 proyectos con las fotos del repositorio. No conecta a Atlas.

Para cargarlos en la base indicada por `MONGODB_URI` y `MONGODB_DB` en `.env`:

```sh
npm run db:seed:demo -- --apply
```

En PowerShell puedes usar `npm.cmd` en lugar de `npm`. Después inicia sesión con tu cuenta habitual y recarga Inicio: los proyectos aparecerán en el feed y las búsquedas. Los perfiles incluyen los tres niveles para revisar las tarjetas.

Las cuentas se identifican como `@demo_maria`, `@demo_lucia`, `@demo_crochet` y `@demo_sofia`, con nombres y biografías de demostración. Sus correos usan `example.invalid` y sus contraseñas son aleatorias, se guardan únicamente como hash y no se muestran; no son cuentas para iniciar sesión. Los proyectos no incluyen patrones descargables ni vídeos ficticios.

La carga usa identificadores estables y la marca `seedTag: "yarnon-feed-demo-v1"`. Repetirla no duplica ni sobrescribe documentos, tampoco restaura proyectos borrados. Se comprueban conflictos de cuentas y proyectos antes de insertar. Si la conexión se interrumpe, puede quedar una carga parcial: repite el comando para completarla. No modifica cuentas, sesiones ni favoritos existentes.

`npm run test:seed` comprueba los datos, las referencias entre autores y proyectos, la repetición de la carga y los conflictos usando una base simulada, sin conectar a Atlas.

## Límites de esta entrega

- No hay todavía verificación de correo ni recuperación de contraseña por correo: requieren configurar un proveedor de envío. El correo sirve para iniciar sesión, pero su propiedad no está verificada.
- Las imágenes se reducen en el navegador y se guardan como datos de imagen limitados en Atlas. Para más volumen conviene migrarlas a un almacenamiento de objetos; la consulta inicial carga las publicaciones completas y aún no tiene paginación.
- Las publicaciones, las dudas y sus respuestas admiten enlaces de YouTube (incluidos enlaces cortos y Shorts), con reproductor y enlace para abrir el vídeo en YouTube. La disponibilidad y la reproducción integrada dependen del vídeo y su autor.
- Cada publicación puede llevar un patrón escrito: materiales, medida y pasos, todo opcional. Va dentro de la publicación, con un máximo de 20.000 caracteres (límites en `shared/pattern.mjs`).
- Se pueden adjuntar hasta 3 patrones PDF, PNG, JPG o WebP de 3 MB cada uno. Se guardan como binarios dentro de la publicación en Atlas; la consulta inicial devuelve solo sus metadatos. La descarga exige sesión y una publicación visible. Al editar se pueden conservar, sustituir o quitar; no se sube nada hasta guardar. Estos límites mantienen los documentos por debajo del máximo de MongoDB. Los nombres de adjuntos históricos de la demo no equivalen a archivos descargables.
- Un proyecto puede llevar un vídeo propio (MP4, MOV o WebM, hasta 3 minutos y 30 MB), que en Inicio se reproduce en bucle y sin sonido. Se guarda en Atlas por trozos de 1 MB (colecciones `videos` y `videoChunks`) y se sirve por rangos. El plan gratuito de Atlas tiene 512 MB en total: para muchos vídeos habrá que ampliarlo o pasar a un almacenamiento aparte.
- No se envían correos ni se cobran pagos.
- Las actualizaciones de otras personas aparecen al recargar, salvo el número de notificaciones y lo que se abre desde ellas; no hay sincronización en tiempo real.

## Comprobaciones

- `npm run build`: TypeScript y compilación del cliente.
- `npm run test:server`: pruebas de integración sobre Atlas. Crean colecciones con un prefijo aleatorio `test_...` en la base configurada y eliminan únicamente esas colecciones al terminar. Cubren unicidad, validación, permisos entre dos cuentas, origen de solicitudes, persistencia, cambio de contraseña, caducidad, logout, dudas, notificaciones y límites de intentos. Necesitan permisos para crear y eliminar esas colecciones temporales.
- `npm run db:check`: conexión y lectura de `users`, sin modificar datos.

## Producción

Ejecuta `npm run build`, configura `NODE_ENV=production` y `APP_ORIGIN=https://tu-dominio` y arranca con `npm start`. La API sirve también `dist/`. Sitúa el proceso tras un proxy HTTPS e indica en `TRUST_PROXY` cuántos proxies hay delante (normalmente 1): sin ese número, los límites de intentos contarían a todo el mundo como un único cliente. No pongas más de los reales, o cualquiera podría falsear su IP; no expongas la app de producción por HTTP. La URI de Atlas permanece exclusivamente en el servidor. No se ha desplegado esta entrega.

La app se adapta al ancho: móvil, tableta (desde 600 px, con varias columnas) y escritorio (desde 900 px, con barra lateral y el detalle a dos columnas).

El proyecto usa CSS propio y los tokens de `src/styles/tokens.css`. El arrastre de ratón está en `src/hooks/useDragScroll.ts`: umbral de 5 píxeles e inercia con `requestAnimationFrame`. En dispositivos táctiles y en escritorio se usa el scroll nativo.
