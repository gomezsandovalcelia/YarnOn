# YarnOn

Demo de **YarnOn**, una red social de crochet: proyectos, patrones, tutoriales y comunidad, con me gustas, comentarios, guardados y filtros por nivel, material, grosor y aguja.

Es una demo hecha a partir del diseño en Figma: un solo perfil, datos de ejemplo y sin backend (lo que haces se guarda en el navegador).

## Cómo arrancarla

```bash
npm install
npm run dev
```

Abre http://localhost:5173

- `/` → landing
- `/app/onboarding` → la app (en escritorio se muestra dentro de un marco de móvil)

## Primera entrega: perfil y publicaciones

- En el perfil, **Editar perfil y ajustes** permite cambiar nombre, usuario, foto, biografía y nivel. Los cambios se reflejan en publicaciones y comentarios propios.
- Las publicaciones propias tienen un menú **Opciones** para editar o eliminar. **Deshacer** aparece en el perfil después de eliminar, hasta recargar la página. Las publicaciones eliminadas dejan de aparecer en inicio, perfil, búsqueda, guardados y recientes.
- El buscador incluye las publicaciones creadas durante la demo.
- Los formularios de perfil y publicación avisan al salir con cambios pendientes. El registro valida la coincidencia de las contraseñas; sigue siendo una simulación y no las almacena.
- Se mantienen los datos locales de versiones anteriores. La autoría usa un identificador estable, independiente del alias.

No hay servidor ni base de datos remota. MongoDB Atlas podría incorporarse mediante una API de servidor, junto con autenticación y almacenamiento de archivos. El cambio y la recuperación de contraseña requieren esa segunda entrega.

El arrastre de ratón se implementa en `src/hooks/useDragScroll.ts`: eventos de puntero, umbral de 5 píxeles e inercia con `requestAnimationFrame`. En dispositivos táctiles se usa el scroll nativo.

## Tecnología

Vite + React + TypeScript + React Router, con CSS propio y los colores del diseño como variables en `src/styles/tokens.css`.
