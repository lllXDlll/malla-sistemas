# Propuesta: panel de detalle colapsable

## Why

Al seleccionar un curso, el panel de detalle se abre a la derecha (hasta 384 px de ancho) y un fondo oscuro cubre la malla. El estudiante ve su cadena resaltada, pero el panel tapa los últimos semestres y el fondo apaga el resto. Si quiere ver la cadena completa, o pasar a otro curso, solo puede cerrar el panel, y eso además quita la selección.

## What Changes

- El panel de detalle tiene un botón "Colapsar panel" junto a Cerrar.
- Al colapsar, el panel se desliza hacia la derecha hasta salir de la pantalla y desaparece el fondo oscuro. Queda visible una pestaña angosta pegada al borde derecho, con el código del curso seleccionado y un ícono para expandir.
- La selección y su resaltado (tarjetas y líneas de la cadena) siguen igual mientras el panel está colapsado, y la malla se puede recorrer y usar entera.
- Con el panel colapsado, un clic en otra tarjeta selecciona ese curso y resalta su cadena, pero el panel sigue colapsado. La pestaña muestra el nuevo código y el detalle se carga para cuando se expanda.
- La pestaña vuelve a expandir el panel con el detalle del curso seleccionado.
- Esc, Cerrar y "Limpiar" cierran todo como hoy, aunque el panel esté colapsado. La próxima vez que se seleccione un curso, el panel abre expandido.
- La animación sigue los tiempos del sistema de diseño y no se anima con "reducir movimiento".

## Capabilities

### New Capabilities

(ninguna)

### Modified Capabilities

- `malla-vista`: nuevos requisitos "Colapsar el panel de detalle" (con teclado, lector de pantalla y reducir movimiento) y "Selección con el panel colapsado". "Cierre accesible del panel" agrega que Esc también cierra el panel colapsado.

## Impact

- Front: `public/index.html` (botón de colapsar en el panel y pestaña lateral), `public/js/ui/detalle.js` (estado colapsado), `public/js/main.js` sin cambios: con el fondo oculto, el clic en una tarjeta ya llega a `seleccionar`, que llama a `panel.abrir`. Prueba nueva `test/detalle.test.js`.
- Solo `index.html` tiene el panel. No cambian el back, la API, el planificador ni Mi avance.
- Despliegue: front (procedimiento F).
