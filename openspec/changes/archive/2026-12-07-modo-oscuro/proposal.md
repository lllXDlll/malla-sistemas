# Propuesta: modo oscuro

## Why

El front solo tiene tema claro. Quien revisa la malla de noche o prefiere un fondo oscuro no puede cambiarlo. Stitch ya definió la paleta oscura (`dark-*` en `tailwind-config.js`, con `darkMode: 'class'`), pero ninguna página la usa.

## What Changes

- Se agrega un selector de tema con tres opciones: **Claro**, **Oscuro** y **Sistema**.
  - Va en la barra superior común de las 4 páginas (`index.html`, `acceso.html`, `avance.html`, `planificador.html`).
  - Por defecto se usa **Sistema**, que sigue `prefers-color-scheme`.
- La elección se guarda en el navegador y vale para todas las páginas y visitas. No se envía al back ni depende de la sesión.
- El tema se aplica antes de pintar la página, para que no se vea un destello claro al cargar en modo oscuro.
- En tema oscuro todas las superficies, textos, bordes, tarjetas, etiquetas de tipo, colores de estado, diálogos, paneles y líneas SVG usan colores oscuros con contraste WCAG AA.
  - Los colores de tipo y de estado reciben equivalentes oscuros, porque hoy solo existen en claro.
- El tema claro queda igual que hoy, píxel por píxel.
- No cambia nada más:
  - Comportamiento, reglas de la malla, textos e íconos de estado siguen igual.
  - API, back, base de datos y datos de progreso no se tocan.

## Capabilities

### New Capabilities
- `tema-visual`: preferencia de tema (Claro, Oscuro, Sistema). Cubre:
  - El selector.
  - La persistencia en el navegador.
  - Que el tema se aplique sin destello.
  - Que el contraste y las señales de estado se mantengan en ambos temas.

### Modified Capabilities
(ninguna: las reglas de malla, acceso, avance y planificador no cambian; solo su apariencia)

## Impact

Solo el front (`malla-front-e07`):

- `front/public/js/tailwind-config.js`: los colores pasan a depender del tema.
- Nueva hoja de estilos compartida, cargada en las 4 páginas.
- Un script pequeño en `<head>` de cada página.
- El selector en la barra superior.
- `ui/lineas-svg.js`: los colores de línea dependen del tema.
- `infraestructura/turnstile-widget.js`: el widget usa el tema activo.
- Un adaptador de almacenamiento para la preferencia (clave nueva `malla-sistemas:tema`).
- Pruebas del front.
- `front/AGENTS.md`: tabla de colores.

No se toca:

- El back `malla-api-e07`.
- D1.
- `front/src/index.js`.

Se despliega solo el front (procedimiento F).
