# Diseño: panel de detalle colapsable

## Context

El panel es un `<aside id="panel-detalle">` fijo a la derecha (`max-w-sm`, z-50), con un fondo `#panel-fondo` (z-40) que cubre la malla y cierra el panel al hacer clic. Hoy por ese fondo no se puede hacer clic en otra tarjeta con el panel abierto. `ui/detalle.js` (`crearPanelDetalle`) lo maneja con `hidden`. `abrir(codigo, tarjeta)` muestra el panel, mueve el foco a Cerrar y carga el curso. `cerrar()` lo oculta, avisa con `alCerrar` (que en `main.js` quita la selección) y devuelve el foco a la tarjeta. Esc está escuchado en el documento. `main.js` llama a `panel.abrir` desde `seleccionar` y a `panel.cerrar` desde "Limpiar". `ui/detalle.js` no tiene pruebas propias.

## Goals / Non-Goals

**Goals:**
- Un estado "colapsado" dentro del panel, sin tocar la selección ni el resaltado, que viven en `main.js`.

**Non-Goals:**
- Recordar el estado colapsado entre recargas o entre una selección y otra después de cerrar.
- Cambiar el ancho del panel, empujar la malla en vez de superponerse, o cambiar el contenido del detalle.

## Decisions

**D1. El estado vive en `crearPanelDetalle`.** Se agrega `colapsado` (falso al abrir desde cerrado) y las funciones `colapsar()` y `expandir()`, que también se exponen. Reglas:
- `abrir()` con `colapsado` en verdadero actualiza el contenido y la pestaña, pero no mueve el foco: queda en la tarjeta en la que se hizo clic.
- `cerrar()` vuelve `colapsado` a falso y oculta la pestaña.

`main.js` no cambia. Alternativa descartada: llevar el estado a `main.js`. Le sumaría lógica de presentación que hoy no tiene.

**D2. Colapsado = `translate-x-full` + `inert`, sin `hidden`.**
- El panel sigue en el DOM y se desliza con `transition-transform`:
  - Al expandir: `duration-surface-enter` y `ease-surface-enter`.
  - Al colapsar: `duration-surface-exit` y `ease-surface-exit`.
  - Con reducir movimiento: `motion-reduce:transition-none`.
- `inert` lo saca del orden de Tab y del árbol de accesibilidad mientras está colapsado.
- Alternativa descartada: poner `hidden` al terminar la transición (`transitionend`). Es más frágil: con reducir movimiento el evento no llega, y cerrar a mitad de la animación deja estados cruzados.

**D3. El fondo se oculta al colapsar.** `fondo.hidden = colapsado`. Con el fondo oculto, los clics llegan a las tarjetas y `seleccionar` hace el resto. Al expandir, el fondo vuelve.

**D4. Marcado nuevo en `index.html`.**
- **Botón de colapsar:** junto a Cerrar, con `data-colapsar-panel`, el ícono `keyboard_double_arrow_right`, `aria-label="Colapsar panel"`, `aria-controls="panel-detalle"` y `aria-expanded="true"`.
- **Pestaña:** `<button id="panel-pestana" hidden>`, fuera del `<aside>`.
  - Posición: `fixed right-0 top-1/2 -translate-y-1/2 z-50`, con borde y esquinas redondeadas solo a la izquierda.
  - Contenido: el ícono `keyboard_double_arrow_left` y el código en `font-mono`.
  - Accesibilidad: `aria-controls="panel-detalle"`, `aria-expanded="false"` y `aria-label="Expandir el detalle de <código>"`.
- **Colores:** variables `light-*`, con lo que funcionan solas en modo oscuro.

**D5. Foco.** Al colapsar, el foco va a la pestaña. Al expandir, va al botón "Colapsar panel". Esc sigue llamando a `cerrar()`, que devuelve el foco a la tarjeta del último curso seleccionado (`origen`).

**D6. Móvil igual que escritorio.** En móvil el panel ocupa todo el ancho. Colapsarlo deja ver los bloques por semestre, y la pestaña se ve igual.

## Risks / Trade-offs

- [`inert` no existe en navegadores muy viejos] → Lo soportan todos los navegadores actuales. Si faltara, el panel colapsado quedaría fuera de la pantalla pero alcanzable con Tab; no rompe nada.
- [La pestaña tapa unos 40 px del borde derecho de la malla] → La malla ya tiene margen a la derecha y desplazamiento horizontal. Se revisa en la captura de la tarea de verificación.
- [Un clic rápido en varias tarjetas con el panel colapsado dispara varias cargas] → El contador `peticion` ya descarta las respuestas viejas.

## Migration Plan

Desplegar el front con el procedimiento F (`index.html` y `js/ui/detalle.js`). Para volver atrás, se vuelven a subir las dos versiones anteriores.
