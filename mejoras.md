# Mejoras estéticas de YarnOn

Propuestas a partir de una revisión del código y de 13 capturas de la landing y la app (24 de noviembre de 2026), con datos simulados en las pantallas privadas. Solo se listan las mejoras pendientes; las terminadas se eliminan y el resto conserva su número.

**Diagnóstico.** La paleta, el logo, las ilustraciones y las fotos funcionan. El problema es la diferencia entre zonas: la landing y el onboarding tienen personalidad, mientras que dentro de la app predominan el fondo crema, las cajas blancas y los iconos negros. El objetivo es llevar esa personalidad a toda la app.

**Prioridad:** 🔴 alta · 🟡 media · 🟢 baja

## Índice

3. [Personalidad](#3-personalidad)
4. [Landing](#4-landing)
6. [Orden de trabajo](#6-orden-de-trabajo)
7. [Decisiones pendientes](#7-decisiones-pendientes)

## 3. Personalidad

### 3.3 Pantallas vacías 🟡

- [ ] Ilustrar Guardados, Buscar y el perfil sin publicaciones con las imágenes del onboarding.
- **Archivos:** [Saved.tsx](src/screens/saved/Saved.tsx), [Search.tsx](src/screens/search/Search.tsx), [Profile.tsx](src/screens/profile/Profile.tsx)

### 3.4 Movimiento 🟢

- [ ] Valorar siluetas de carga en lugar del ovillo de "Cargando tus proyectos…".

## 4. Landing

### 4.1 Desbordamiento en móvil 🔴

- **Problema:** las tres tarjetas de "Cómo funciona" llegan a 436 px de ancho en pantallas de 375 y 402 px. El origen es la captura de "Crea y comparte", con un ancho fijo de 420 px.
- [ ] Limitar las capturas al ancho disponible.
- **Archivos:** [Landing.tsx, línea 83](src/screens/landing/Landing.tsx#L83), [Landing.css, línea 607](src/screens/landing/Landing.css#L607)

### 4.2 Acceso en móvil 🔴

- **Problema:** por debajo de 640 px, el botón "Iniciar sesión" desaparece de la cabecera.
- [ ] Mantener un acceso visible para quienes ya tienen cuenta.
- **Archivo:** [Landing.css](src/screens/landing/Landing.css)

### 4.3 Credibilidad 🔴

- **Problema:** "+12.000 creadoras" y los testimonios parecen de ejemplo, pero YarnOn ya tiene cuentas reales.
- [ ] Quitarlos hasta tener datos y opiniones verdaderos.
- **Archivo:** [Landing.tsx, líneas 94](src/screens/landing/Landing.tsx#L94) y [212](src/screens/landing/Landing.tsx#L212)

### 4.4 Capturas de "Cómo funciona" 🟡

- **Problema:** se ven pequeñas y tienen tamaños desiguales.
- [ ] Usar una sola pantalla grande por paso, todas del mismo tamaño.
- [ ] Actualizarlas cuando termine el rediseño de la app.

### 4.5 Iconos 🟢

- [ ] Sustituir los emojis por iconos propios con el estilo de la marca.

## 6. Orden de trabajo

1. **Arreglos rápidos:** 4.1, 4.2 y 4.3.
2. **Detalles:** 3.3 y 3.4.
3. **Landing:** 4.4 y 4.5.

## 7. Decisiones pendientes

- [ ] **Figma:** decidir si la app puede alejarse del diseño actual o si la propuesta se valida antes allí. Afecta sobre todo al apartado 3.
- [ ] **Cambios sin commit:** guardarlos antes de empezar, porque incluyen archivos de estilos que también se modificarían.
