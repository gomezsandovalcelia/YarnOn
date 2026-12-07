# YarnOn: sistema de diseño

Consultar antes de crear o cambiar cualquier pantalla, componente, estilo o texto de la interfaz. Los valores están en [tokens.css](src/styles/tokens.css): si algo no coincide con este documento, manda el código y hay que corregir esto.

## 1. Cómo usarlo

Antes de empezar:

1. Buscar si ya existe (apartado 6). Reutilizar o ampliar un componente antes de crear otro.
2. Usar los tokens. Ningún color, radio, sombra o tamaño de texto suelto en la app.
3. Decidir cómo se ve en móvil, tableta y escritorio (apartado 5).
4. Prever todos los estados: cargando, vacío, error, enviando, desactivado, foco y textos largos.

Al terminar, pasar la lista del apartado 11. Si lo nuevo añade un token, un componente compartido o una regla, actualizar este documento en el mismo cambio.

Los componentes de librerías externas se adaptan a estos tokens, formas y textos. No traen su paleta, su tipografía ni sus sombras.

## 2. Carácter

Tranquila, limpia y artesanal: base blanca y negra con grises, verde solo para destacar, formas redondeadas y mucho aire.

- **La foto manda.** Lo tejido es lo que da color; la interfaz acompaña en tonos suaves.
- **Plana.** Las superficies se separan por color o por una línea fina. La sombra se reserva para lo que flota.
- **Un botón principal por pantalla o panel.** El resto, secundarios o de texto.
- **El crochet, en detalles con función:** puntada entre secciones, foto que se abre como un ovillo, ovillo al cargar. Nunca como relleno.
- **Sin corazones ni «Me gusta».** Un proyecto se guarda, se comenta, se hace o se pregunta por él. Los propios no se guardan: no llevan el marcador ni salen en Guardados.
- Solo hay tema claro.

## 3. Fundamentos

### Color

La interfaz usa los colores por **función**. Los de la paleta, solo para decorar y para las etiquetas. La base es **blanca, negra y gris**; **el verde solo destaca**: lo seleccionado, lo nuevo y lo activo. Es un verde **salvia pastel**, mono y acogedor: va en rellenos, píldoras, subrayados, bordes y puntos, nunca como color de texto; el texto encima, en negro. El botón principal y los enlaces son negros. Etiquetas, avisos, botones secundarios y paneles de apoyo van en gris. No usar verde en lo que no haya que señalar.

Los nombres de la paleta son anteriores al cambio y se conservan: `--niebla` es el blanco, `--cacao` el negro, `--piedra` y `--topo` grises, y `--bosque`, `--salvia` y `--oliva` los verdes.

| Token | Valor | Uso |
| --- | --- | --- |
| `--fondo` | blanco `#ffffff` | Fondo de pantallas, diálogos y botones redondos sobre fotos |
| `--superficie` | gris al 35 % `#f1f1f1` | Campos, buscador, barra de navegación, hueco de fotos |
| `--fondo-secundario` | gris al 55 % `#e8e8e8` | Avisos, botón secundario, etiquetas, cajas de apoyo |
| `--texto` | negro `#141414` | Texto principal |
| `--texto-suave` | `#555555` | Texto de apoyo, etiquetas de campo, placeholders, iconos |
| `--titulo` | negro | Títulos |
| `--primario` / `--sobre-primario` | negro / blanco | Botón principal, enlaces de texto, borde y contorno de foco |
| `--destacado` | salvia oscura `#7d8a7e` | Bordes, iconos y puntos de lo destacado: filtro o etiqueta elegida, paso del onboarding, marcador de guardado. Nunca texto |
| `--resaltado` | salvia muy clara `#e7f0e8` | Fondo de lo destacado: filtros activos, etiqueta elegida, `StatusTag`, halo del foco |
| `--activo` / `--sobre-activo` | salvia pastel `#c3d9c5` / negro | Píldoras: pestaña abierta (móvil y escritorio), `CountBadge`, subrayado de rotulador de la landing |
| `--acento` | gris `#7a7a7a` | Puntadas, hilo, adornos |
| `--peligro` | `#a3352b` | Borrar o perder datos. Nada más |
| `--borde`, `--line` | gris al 60 % `#e5e5e5` | Línea fina de separación |

Contraste medido (mínimo 4,5:1 en texto y 3:1 en iconos):

| Texto | Sobre `--fondo` | Sobre `--superficie` | Sobre `--fondo-secundario` | Sobre `--resaltado` |
| --- | --- | --- | --- | --- |
| `--texto`, `--titulo`, `--primario` | 18,4 | 16,3 | 15,0 | 14,9 |
| `--texto-suave` | 7,5 | 6,6 | 6,1 | 6,0 |
| `--peligro` | 6,8 | 6,0 | 5,5 | 5,5 |
| `--acento` | **4,3, no** | **3,8, no** | **3,5, no** | **3,5, no** |
| `--destacado` (borde, icono) | 3,6, solo no texto | 3,2, solo no texto | **2,95, no** | 3,1, solo no texto |

- Sobre `--primario` y `--peligro`, texto blanco (18,4 y 6,8). Sobre `--activo`, texto negro (12,3).
- `--destacado` solo como borde o icono sobre blanco; sobre fondos grises o verdes, acompañarlo de otra señal (relleno `--resaltado`, peso, `aria-pressed`).
- `--acento` solo para adornos e iconos grandes, nunca para texto.
- El color nunca es la única señal: sumar forma, texto, borde, peso o ✓.
- Para un tono intermedio, `color-mix(in srgb, var(--token) N%, var(--fondo))`. No inventar un hex.
- Fondo oscuro detrás de un diálogo: `color-mix(in srgb, var(--cacao) 40%, transparent)`; 60 % si se mira una foto.
- El gris de `--fondo-secundario` sirve para avisos y para errores: los distingue el texto y el `role`, no el color. `--peligro` no se usa para errores de formulario.

### Tipografía

Quicksand (`--font-title`) en títulos y Nunito Sans (`--font-base`) en todo lo demás. Se aplican con las clases de [global.css](src/styles/global.css):

| Clase | Tamaño y peso | Uso |
| --- | --- | --- |
| `text-h1` | 28, 700, Quicksand | Título de bienvenida y pantallas de una sola idea |
| `text-h2` | 22, 700, Quicksand | Título de pestaña y de perfil |
| `text-title` | 18, 600, Quicksand | Cabecera interior, sección, diálogo, tarjeta |
| `text-boton` | 16, 600 | Botones, alias, títulos de campo agrupado |
| `text-body` | 16, 400 | Texto normal y campos |
| `text-caption` | 12, 500 | Etiquetas, ayudas, datos menores |

- Tamaños: 12, 14, 16, 18, 22 y 28 (`--text-xs` a `--text-2xl`). 14 (`--text-sm`) para etiquetas de campo y datos secundarios.
- Los títulos de tarjeta llevan `text-title` a `--text-md`; hacen falta dos clases en el selector para que gane.
- Texto de lectura: `line-height: 1.5` y hasta `68ch`. Los campos, nunca por debajo de 16 px (iOS haría zoom).
- Sin mayúsculas sostenidas, cursiva decorativa ni espaciado entre letras.

### Espacio

Múltiplos de 4: `--space-1` (4) a `--space-8` (32) y `--space-10` (40). No hay `--space-9`.

- Margen lateral de toda pantalla: `--space-gutter` (20; desde 600 px, 32).
- Arriba en las pestañas: `--screen-top`, que incluye la zona segura.
- Abajo en las pestañas: lo pone `[data-tab-scroll]`, para no quedar bajo la barra. En el resto, `env(safe-area-inset-bottom)`.
- Referencias: 12 entre iconos y texto, 16 entre bloques pequeños, 20 entre campos, 32 entre secciones.
- Un valor suelto solo se admite para ajustar ópticamente un icono o su zona de pulsación, con un comentario.

### Forma

| Token | Uso |
| --- | --- |
| `--radius-control` (12) | Botones, campos, avisos, miniaturas pequeñas |
| `--radius-card` (20) | Fotos, tarjetas, paneles, diálogos |
| `--radius-pill` | Etiquetas, buscador, barra de navegación, botón de filtros |
| `50%` | Avatares y botones redondos de icono |

### Elevación y capas

- `--shadow-soft` vale `none` a propósito: sin sombras por defecto.
- `--shadow-float` solo en lo que flota: navegación, diálogos, panel de filtros, avisos.
- `--shadow-focus` es el halo del campo que se está rellenando.
- `z-index`: 1 dentro de una tarjeta, 2 cabecera fija, 2-3 tarjeta desplegada, 5 navegación y panel a pantalla completa, 20 «Saltar al contenido», 100 aviso de la API. Para lo modal, `<dialog>` nativo, que no necesita `z-index`.

### Iconos

- Caja de 24, trazo de 2, puntas y uniones redondas, sin relleno. Rellenos solo para indicar «activo» (guardado, pestaña abierta).
- En `src/assets/icons`, con `#555555`. Si deben cambiar de color, SVG en línea con `currentColor` y `aria-hidden`.
- Tamaños: 24 general, 26 en acciones de publicación y navegación, 36 la flecha de volver.
- Nada de emojis como iconos, ni otra librería de iconos.

### Imágenes

- Foto de publicación en móvil: 5:6. En cuadrículas: 1:1. Vídeo de YouTube: 16:9. Siempre `object-fit: cover` y fondo `--superficie`.
- Vídeo del proyecto (`PostVideo`): ocupa el sitio de la foto, con su misma forma y encuadre, y la foto es su portada. En Inicio, en bucle y sin sonido solo mientras se ve casi entero, con `VideoToggle` (pausar) en la esquina izquierda; con movimiento reducido empieza en pausa. En el detalle, con controles. En las cuadrículas no se reproduce: lleva `VideoMark` («Vídeo»).
- En el detalle desde 600 px y en el visor, `contain`: la foto entera, porque puede llevar el diagrama.
- Respetar `imagePosition` y `cardPosition`. `loading="lazy"` en cuadrículas. Clase `project-photo` para la animación de entrada.
- Avatares: 24 en tarjetas, 36 en cabecera de publicación, 45 en comentarios, 80 en perfil (120 desde 600 px), 96 en ajustes.

### Ilustraciones

- En `src/assets/illustrations`: la gata del acceso (`gata-ovillo.svg`, de fondo en `LogoScreen` desde 900 px) y las tres de la bienvenida.
- Dibujo propio a trazo, como un garabato a mano: línea negra (`--cacao`) de 6-7 con puntas redondas, rellenos blancos y brillos y puntos sueltos.
- Son lo único de la interfaz con color propio, para dar calidez a una app en blanco y negro. Paleta pastel, solo para ellas:
  - Ovillos y madejas, con relleno y hebras más oscuras: rosa `#f7c6cf` / `#e597a6`, lavanda `#d9cdf2` / `#a995d8`, melocotón `#fcd5b5` / `#eca877`.
  - Detalles: celeste `#c4e1f2` y `#e3f1f9`, rosa `#f4b6c2`, salvia `#c3d9c5` (el mismo verde que la interfaz).
  - Estrellas: amarillo `#ffe08a`, con su contorno negro.
- El hilo que sale de un ovillo o una madeja lleva el color de sus hebras.
- Crochet de verdad: ganchillo, nunca agujas de punto. Sin corazones. Nada copiado ni calcado de otra ilustración.
- Decorativas: `alt=""`.

### Marca

Logo en `src/assets/logo.svg` y símbolo en `public/favicon.svg`. Sin deformar, recolorear ni sombrear. `design/logos` guarda propuestas: la app no las usa.

## 4. Movimiento

Las animaciones compartidas están en [motion.css](src/styles/motion.css). Antes de escribir una nueva, usar las que hay:

| Elemento | Animación |
| --- | --- |
| Foto de proyecto | `reveal-bloom`, se abre en círculo |
| Texto | `reveal-rise`, sube 10 px |
| Avatar, icono, cifra | `reveal-pop`, con rebote |
| Pestaña / pantalla interior | `screen-fade` / `screen-rise` |

- Listas y cuadrículas: `data-reveal` en cada elemento y `useReveal` en el contenedor, con `skipInitial` al volver.
- Duraciones: 0,15 s en estados, 0,2-0,3 s en paneles, 0,35-0,45 s en entradas. `--ease-out` para entrar, `--ease-spring` solo en elementos pequeños.
- `backwards` y no `both`: no debe quedar un `transform` al terminar.
- Los efectos de pasar el ratón con movimiento, dentro de `@media (hover: hover) and (prefers-reduced-motion: no-preference)`. Zoom máximo de una foto: 1,03.
- El movimiento reducido está resuelto de forma global para CSS. El scroll animado por código, con `smoothBehavior()`.

## 5. Pantallas y adaptación

| Ancho | Qué es | Navegación |
| --- | --- | --- |
| < 600 | Móvil, base del diseño (Figma, 402 px) | Cápsula flotante abajo |
| 600-899 | Tableta, una columna centrada o varias tarjetas | Cápsula flotante abajo |
| ≥ 900 | Escritorio | Barra lateral de 92 px (solo iconos) |
| ≥ 1200 | Escritorio ancho | Barra lateral de 232 px, con nombres |

- Se escribe primero el móvil y se amplía con `@media (min-width: …)`. Para un máximo, `599.98px` u `899.98px`. Sin otros cortes de ancho en la app.
- `useMediaQuery` solo si cambia el contenido; si cambia el aspecto, CSS.
- Formularios y lectura en una columna: `--column` (560). En escritorio se divide en dos columnas si hay foto y datos: 960 ajustes, 1000 formularios, 1040 guía, 1120 detalle.
- Cuadrícula de proyectos: 2 columnas en móvil; desde 600 px, `repeat(auto-fill, minmax(220px, 1fr))` con `--space-8` y `--space-6`. Siempre `minmax(0, 1fr)` en columnas fijas.
- Alturas con `100dvh`, no `100vh`.
- Debe funcionar a 320 px y con el texto al 200 %, sin scroll horizontal.

**Tipos de pantalla**

- **Pestaña** (Inicio, Buscar, Guardados, Perfil): dentro de `TabsLayout`, con `data-tab-scroll`, `useDragScroll` y `useScrollMemory`.
- **Interior** (detalle, formularios, ajustes): `ScreenHeader` con flecha y título centrado; `useGoBack` para volver.
- **Con logo** (acceso, bienvenida): `LogoScreen`.
- Toda pantalla lleva un solo `h1`, aunque sea `visually-hidden`, y su título y foco van por `useRouteAnnounce`.

## 6. Componentes

### Compartidos (`src/components`)

| Componente | Para qué | Notas |
| --- | --- | --- |
| `Button` | Toda acción con texto | Ver abajo |
| `IconButton` | Acción solo con icono | `label` obligatorio. Dar relleno hasta 44 px: icono de 24 → 10, de 26 → 9, de 36 → 4 |
| `TextField` | Campo de una línea con etiqueta | Alto 48. La etiqueta siempre visible; el placeholder no la sustituye |
| `TextAreaField` | Campo de varias líneas con etiqueta | Crece con el texto. `hint` para la ayuda o el límite |
| `SelectField` | Desplegable nativo con etiqueta | Opciones de una línea: recortar las largas |
| `YouTubeField`, `YouTubeVideo` | Enlace opcional a un vídeo y su reproductor | En proyectos, dudas y respuestas. Validar con `validYouTube` al enviar y mostrar `youtubeError` junto al botón. El reproductor, 16:9 con «Ver en YouTube ↗»; sin enlace válido no ocupa sitio |
| `CheckField` | Preferencia que se activa o desactiva | Casilla nativa de 24 en una fila de 44, con `hint` si la consecuencia no es obvia |
| `SearchBox` | Buscar | Píldora de 48, con botón de borrar |
| `Badge`, `BadgeButton` | Etiquetas de proyecto y filtros | `nivel`, `material`, `grosor`, `aguja`. Seleccionada: color pleno, borde y `aria-pressed` |
| `Avatar`, `UserLink` | Persona y enlace a su perfil | Para enlazar a alguien, siempre `UserLink` |
| `DateLabel` | Cuándo se publicó algo | «Hoy, 14:32», «Ayer, 14:32», «12 mar», «12 mar 2025». Junto a quien lo publica y fuera de su enlace; en los perfiles, bajo el título. No en miniaturas con solo foto y título |
| `ScreenHeader`, `AppHeader`, `MainNav`, `TabsLayout`, `LogoScreen` | Estructura | No rehacer cabeceras ni navegación |
| `StatusTag` | Marca corta de estado o de papel: «Nueva», «Resuelta», «Autor/a» | No es una etiqueta de proyecto |
| `CountBadge` | Número sobre un icono, hasta «9+» | Decorativo: el nombre del control dice cuántas hay («Notificaciones, 3 nuevas») |
| `NotificationsBell` | Campana de la cabecera de Inicio | Menos de 900 px; en escritorio, en `MainNav` |
| `ConfirmDialog` | Preguntar antes de perder datos | Foco en cancelar; el error se muestra dentro |
| `UnsavedChangesDialog` | Salir sin guardar | Con `useUnsavedChanges` |
| `SessionDialog` | Sesión caducada o cambiada | No duplicar |
| `YarnLoader` | Carga de pantalla completa | Con texto |
| `ProgressDots` | Pasos | |

### De publicaciones y resultados (`src/features`)

`PostContent` y `PostBadges` (publicación), `PostVideo`, `VideoToggle` y `VideoMark` (vídeo del proyecto), `ProjectGrid` y `PostGrid` (cuadrículas), `SaveButton`, `FilterBlock`, `FiltersScreen` y `ActiveTags` (filtros), `Comments` y `CommentsSheet`, `ProjectForm`, `PatternFields` y `PatternSteps`, `ResultsGallery`, `ResultViewer` y `ResultForm`, `QuestionsSection` y `QuestionCard`. Los perfiles usan `ProfileCard`.

**Dudas.** En lista van planas, separadas con una línea; toda la tarjeta lleva a la duda. Su estado siempre se escribe: «Sin responder», «2 respuestas», «Resuelta, 1 respuesta». Llevan `StatusTag` «Duda nueva», «Respuesta nueva», «Autor/a», «Preguntó» y «Resuelta». Las novedades se dicen con texto («Mis dudas (2 novedades)»), sin puntos de color.

**Notificaciones** (`src/features/notifications`). `NotificationList` es la misma en la pantalla y en `NotificationsPanel`, el panel de escritorio que sale junto a la barra lateral. Cada una, separada con una línea: avatar, título en negrita, frase con la persona y el proyecto en negrita, principio del texto, foto si la hay, y fecha con «Nueva». Solo lleva botón la que espera algo de ti. Toda la tarjeta es un enlace; el perfil y archivar van por encima. Bandeja y Archivadas, con `.notification-tabs` (subrayado): enlaces con `aria-current` en la pantalla y botones con `aria-pressed` en el panel.

**Dos listas en una pantalla.** Como en «Mis dudas» (`.question-tabs`): enlaces en una barra `--superficie`, la actual con `aria-current`, fondo y borde. La elegida va en la URL y con `replace`.

### Botones

| Variante | Cuándo |
| --- | --- |
| `primary` | La acción principal, una por pantalla o panel |
| `secondary` | Alternativa o acción de apoyo |
| `ghost` | Acción menor o salida |
| `danger` | Confirma un borrado, dentro de `ConfirmDialog` |
| `danger-ghost` | Abre esa pregunta |

`size="lg"` en bienvenida y estados vacíos; `size="block"` (todo el ancho, 44 px) en formularios y diálogos. En un diálogo, dos columnas: cancelar a la izquierda, confirmar a la derecha.

### Campos largos y desplegables

Usar `TextAreaField` y `SelectField`, que comparten estilos con `TextField` ([TextField.css](src/components/TextField.css)). Los formularios de proyecto, patrón y resultado aún llevan `.project__textarea` ([ProjectForm.css](src/features/posts/ProjectForm.css)), con su propia forma de crecer: no copiarla en sitios nuevos.

### Nuevo componente

- `Nombre.tsx` y `Nombre.css` juntos. A `src/components` si sirve para cualquier pantalla; a `src/features` si conoce publicaciones, patrones o resultados; si no, junto a su pantalla.
- CSS con `bloque__elemento`, variantes `bloque--variante` y estados `is-estado`. Sin estilos en línea, salvo valores calculados.
- `<dialog>` nativo con `showModal()` para lo modal; `<details>` para lo desplegable.
- Tarjeta entera pulsable: enlace con `::after` a `inset: 0`, y los demás controles con `z-index: 1`.

## 7. Estados

| Estado | Cómo |
| --- | --- |
| Cargando pantalla | `YarnLoader` con texto |
| Cargando una parte | Texto con `role="status"`: «Preparando imagen…» |
| Enviando | El botón cambia a «Guardando…» y se desactiva. Los campos con foco, `readOnly` y no `disabled` |
| Vacío | Texto centrado en `--texto-suave`: qué falta y cómo empezar |
| Sin resultados | Explicar y ofrecer «Quitar filtros» |
| Error de formulario | `form-error` con `role="alert"`, junto al botón de enviar. Se conserva lo escrito |
| Confirmación | Aviso breve con `role="status"` |
| Borrado | Pregunta antes; «Deshacer» después si se puede |
| Desactivado | Fondo al 35 % y texto `--texto`, no solo opacidad. Si debe conservar el foco, `aria-disabled` |
| Contenido no disponible | Decirlo en su sitio, sin dejar un hueco ni un enlace roto |

Nada se muestra como guardado hasta que la API lo confirma, y un error no borra lo escrito.

## 8. Formularios

- Una columna, etiqueta encima, separación de 20 (18 en ajustes). Lo opcional se marca con «(opcional)» en la etiqueta.
- Límites y formatos, antes de equivocarse: «Hasta 10 MB».
- `type`, `autoComplete`, `maxLength`, `required` y `enterKeyHint` correctos. Las mismas reglas se validan en el servidor.
- `aria-invalid` en el campo y `aria-describedby` hacia su error.
- `useUnsavedChanges` en todo formulario que pueda perder algo.
- Subir foto: zona con borde discontinuo (puntadas) mientras está vacía y vista previa con su encuadre final después.

## 9. Accesibilidad

- Zona de pulsación mínima de 44 × 44 px, aunque el dibujo sea menor.
- Foco visible siempre: `outline: 2px solid var(--primario)` con `outline-offset: 2px` (4 en tarjetas) en `:focus-visible`. Los campos usan borde y halo.
- Todo se usa con teclado. Escape y pulsar fuera cierran, y el foco vuelve al botón que abrió.
- Elementos nativos antes que ARIA. `aria-pressed` en interruptores, sin cambiar a la vez el nombre; `aria-current` en navegación.
- Cambios que no se ven de golpe, con `role="status"`; errores, con `role="alert"`.
- `alt=""` si el texto de al lado ya lo dice; si no, describir.
- `forced-colors`: si un estado depende del fondo, añadir un borde.
- `overflow-wrap: anywhere` en todo texto de usuarios.

## 10. Textos

- En español, de tú, con frases cortas y verbo concreto. Mayúscula solo al principio.
- Neutros: «la primera persona en comentar», «personas». Evitar «nuevo/a» y el masculino genérico. Excepción decidida: «Autor/a» en las respuestas de quien publicó el proyecto.
- Comillas «», puntos suspensivos `…` y singular y plural correctos («1 proyecto», «3 proyectos»).
- El botón dice qué hace: «Guardar cambios», «Sí, borrar». Mejor que «Aceptar».
- Los errores explican qué ha pasado y qué hacer: «Elige una imagen válida de hasta 10 MB.» Sin códigos ni inglés.
- La confirmación pregunta y explica la consecuencia: «¿Salir sin guardar?» «Si sales ahora, se perderán.»
- Un guiño al crochet solo donde no estorba: «Algo se ha enredado». Nunca en errores que hay que resolver.
- Vocabulario: **proyecto** es lo que se teje; **publicación**, su ficha en YarnOn; **patrón**, las instrucciones; **Guardar**, añadir a Guardados; **Así les ha quedado**, las fotos de otras personas; **Mi versión**, la propia; **duda**, una pregunta pública sobre un proyecto; **respuesta**, lo que se contesta en ella; **Resuelta**, cuando lo dice quien preguntó. Un **comentario** opina; una duda pide ayuda.

## 11. Lista antes de dar algo por terminado

- [ ] Reutiliza lo que existe y solo usa tokens.
- [ ] Revisado a 320, 402, 768, 1024 y 1440 px, y con el texto al 200 %.
- [ ] Funciona con teclado, con foco visible y zonas de 44 px.
- [ ] Contraste suficiente y ningún estado depende solo del color.
- [ ] Estados de carga, vacío, error, enviando y desactivado.
- [ ] Aguanta textos muy largos, sin foto, sin descripción y con un solo elemento.
- [ ] Movimiento reducido y contraste alto.
- [ ] Un solo botón principal y textos según el apartado 10.
- [ ] `npm run build` pasa.
- [ ] Este documento sigue siendo cierto.

## 12. Excepciones

**Con permiso**

- **Landing** (`src/screens/landing`): tiene su escala de títulos, botones `lbtn`, sombras y cortes propios (1100, 860 y 640). Comparte paleta, tipografías y radios. No llevar sus estilos a la app ni al revés.
- **Diagramas de puntos** (`src/features/patterns`): tamaños propios del dibujo.
- **Tarjeta desplegada de Inicio**: su sombra y su reborde tapan a la vecina.

**Que no hay que copiar.** Existen hoy, pero lo nuevo no debe repetirlas:

- Medidas heredadas de Figma en comentarios (17, 23, 25, 26 px) y separaciones sueltas de 5, 6, 13 o 18 px.
- Fondo de diálogos escrito como `rgba(48, 44, 38, 0.4)`, y avisos repetidos (`settings__notice`, `session-dialog__error`) en vez de `form-error`.
- Zonas de 24 px en «Borrar búsqueda» y de 32 px al quitar un archivo.
- `Guardar` cambia de nombre y además lleva `aria-pressed`.
- El fondo de los campos se distingue poco de la pantalla (1,29:1) y no lleva borde.
- Placeholders con tres puntos (`...`), los genéricos como «Texto» y «¿Eres nuevo/a…?».
- Estilos en línea de `ComingSoon`.
