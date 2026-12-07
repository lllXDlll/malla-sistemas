# Tareas: panel de detalle colapsable

## 1. Estado colapsado del panel

- [x] 1.1 Pruebas primero en `front/test/detalle.test.js`, con un documento falso como en `test/sesion.test.js`:
  - `colapsar()` aplica `translate-x-full` e `inert` al panel, oculta el fondo, muestra la pestaña con el código y pasa el foco a la pestaña.
  - `expandir()` lo revierte y pasa el foco al botón "Colapsar panel".
  - `aria-expanded` del botón y de la pestaña cambian en cada paso.
  - `abrir()` con el panel colapsado no lo expande, actualiza la pestaña y no mueve el foco.
  - `cerrar()` con el panel colapsado oculta la pestaña, llama a `alCerrar` y el próximo `abrir()` abre expandido.
  - Esc cierra también con el panel colapsado.
  - Verificar: las pruebas fallan antes del cambio.
- [x] 1.2 Implementar D1, D2, D3 y D5 de design.md en `front/public/js/ui/detalle.js`, y actualizar su comentario de cabecera.
  - Verificar: `npm test` en verde (back y front).

## 2. Marcado

- [x] 2.1 En `front/public/index.html` (design.md D4):
  - Agregar el botón "Colapsar panel" junto a Cerrar.
  - Agregar la pestaña `#panel-pestana`.
  - Agregar al `<aside>` las clases de transición con `motion-reduce:transition-none`.
  - Verificar: `npm test` en verde y la página carga sin errores de consola.

## 3. Verificación en el navegador

- [x] 3.1 Script con el arnés de `scratchpad/s5` a 1600 px:
  - Seleccionar IS-581 y colapsar: el panel queda fuera de la pantalla, el fondo oculto, la pestaña con "IS-581" y la cadena sigue resaltada.
  - Clic en IS-281 con el panel colapsado: cambia la cadena, la pestaña dice "IS-281" y el panel sigue colapsado.
  - Expandir: se ve el detalle de IS-281.
  - Esc con el panel colapsado: sin pestaña ni resaltado, y el foco en la tarjeta de IS-281.
  - Con teclado: Tab no entra al panel colapsado.
  - Con `prefers-reduced-motion: reduce`: sin transición.
  - Móvil (390 px): colapsar y expandir funcionan.
  - Capturas en claro y en oscuro, expandido y colapsado.
  - Verificar: todas las comprobaciones del script pasan, sin errores de consola.

## 4. Despliegue y cierre

- [x] 4.1 Desplegar el front (procedimiento F) y comparar el sha256 de los archivos públicos con los locales.
  - Verificar: todos iguales.
- [x] 4.2 Anotar la prueba en `docs/PROGRESO.md`.
  - Verificar: entrada nueva en el registro.
- [x] 4.3 Prueba del usuario en producción y su confirmación.

## Workflow follow-up

- Commit "panel-detalle-colapsable: …" y archivar el cambio, sincronizando `malla-vista`.
