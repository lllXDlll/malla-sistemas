# Tareas: barra superior estable

## 1. Línea base

- [x] 1.1 Guardar la línea base antes de editar:
  - La medición cuadro a cuadro de la barra con `scratchpad/mo/barra-frames.mjs`, en las 4 páginas, como invitado y con una cuenta `prueba-`, a 1400 px y a 768 px.
  - Los colores de la barra con `cap-colores.mjs`, en claro y en oscuro.
  - Verificar: los archivos de línea base existen en el scratchpad y reproducen los saltos de proposal.md.

## 2. Sesión recordada

- [x] 2.1 Pruebas primero en `front/test/infraestructura/sesion-local.test.js`:
  - `leer()` sin datos devuelve `null`.
  - `guardar({ nombre, email })` guarda solo `{ nombre }`.
  - `guardar(null)` borra la clave `malla-sistemas:sesion`.
  - Con el almacenamiento bloqueado no se lanza ningún error.
  - Crear `js/infraestructura/sesion-local.js` (design.md D2).
  - Verificar: `npm test` en verde.
- [x] 2.2 `ui/sesion.js`: `crearBarraSesion` recibe `recuerdo`. `mostrar(usuario)` actualiza `data-sesion` en `<html>` y llama a `recuerdo.guardar(usuario)`.
  - Ajustar `front/test/sesion.test.js`.
  - Verificar: `npm test` en verde.
- [x] 2.3 Conectar el recuerdo en `main.js`, `planificador-main.js` y `avance-main.js`: pasarlo a la barra y llamar a `guardar(null)` en `cerrarSesion`, también si el cierre falla.
  - En `acceso-main.js`: llamar a `guardar(usuario)` al iniciar sesión, al crear la cuenta y cuando detecta una sesión ya iniciada.
  - Verificar: `npm test` en verde y una revisión del código de los 4 archivos.

## 3. Script inicial y CSS

- [x] 3.1 Renombrar `tema-inicial.js` a `js/infraestructura/pintado-inicial.js` y ampliarlo (design.md D1 a D3):
  - `data-tema-pref` en `<html>`.
  - `data-sesion` en `<html>`.
  - `--sesion-nombre` con el nombre escapado.
  - Pasar la prueba a `test/infraestructura/pintado-inicial.test.js`, que corre en vm y cubre:
    - Preferencias de tema.
    - Con sesión y sin sesión.
    - Nombre con comillas, barra invertida y salto de línea.
    - Almacenamiento bloqueado.
  - Actualizar el `<script>` de las 4 páginas.
  - Verificar: `npm test` en verde.
- [x] 3.2 Agregar a `css/tema.css`:
  - La regla de la opción activa del selector.
  - Las reglas de visibilidad inicial de la sesión y `[data-sesion-nombre]:empty::before`.
  - `html { scrollbar-gutter: stable; }`.
  - Verificar: `test/tema-tokens.test.js` sigue en verde y la regla activa usa solo tokens.

## 4. Selector de tema en el HTML

- [x] 4.1 Prueba de marcado en `front/test/barra-superior.test.js`. Comprueba en las 4 páginas que:
  - `[data-selector-tema]` trae `role=group`, `aria-label="Tema"` y 3 `button[data-tema]` (claro, oscuro, sistema) con ícono y texto.
  - `<head>` carga `pintado-inicial.js` antes del CDN de Tailwind.
  - Verificar: la prueba falla antes del cambio.
- [x] 4.2 Escribir el marcado del selector en las 4 páginas, igual al que hoy genera `ui/tema.js`, con las clases inactivas.
  - Verificar: la prueba 4.1 pasa.
- [x] 4.3 `ui/tema.js`:
  - Usar los botones existentes y crearlos solo si no hay ninguno.
  - Dejar de alternar las clases ACTIVA e INACTIVA.
  - Mantener `aria-pressed` y el evento `tema-cambiado`.
  - Actualizar `data-tema-pref`.
  - Ajustar `test/tema.test.js` con un caso de contenedor con botones y otro de contenedor vacío.
  - Verificar: `npm test` en verde.

## 5. Contador de créditos

- [x] 5.1 Medir en Chrome headless el ancho de "Créditos aprobados: 888" con la clase del contador.
  - Agregar `inline-block` y ese `min-w-[…]` al `#contador-creditos` de `index.html`, `planificador.html` y `avance.html`.
  - Verificar en headless: el ancho del contador es el mismo con "0" y con "128".

## 6. Verificación

- [x] 6.1 `npm test` en la raíz: back y front en verde.
- [x] 6.2 Chrome headless contra un servidor local, con `barra-frames.mjs`, en las 4 páginas:
  - Casos: invitado y con sesión simulada (el estado recordado más una respuesta falsa de `/api/me`), a 1400 px y a 768 px.
  - Esperado: la barra no cambia desde el primer cuadro.
  - Esperado: ninguna entrada de layout shift en la barra.
  - Esperado: el nombre se ve desde el primer cuadro.
  - También comprobar:
    - Con sesión vencida (recordado "con sesión" y `/api/me` 401), la barra cambia una sola vez a "Iniciar sesión".
    - Después de cerrar sesión, la clave ya no existe.
- [x] 6.3 Comparar los colores de la barra con la línea base de 1.1, en claro y oscuro: sin diferencias.
  - Comprobar el selector con teclado y la opción activa desde el primer cuadro, con la preferencia en "Oscuro".
  - Verificar: sin errores en la consola.
- [x] 6.4 Actualizar `front/AGENTS.md`:
  - `pintado-inicial.js` como único script clásico.
  - El estado de sesión recordado y su clave.
  - El selector escrito en el HTML.
  - Verificar: releer y comprobar que coincide con design.md.

## 7. Producción

- [x] 7.1 Desplegar el front (procedimiento F).
  - Verificar: los hashes de todos los archivos públicos coinciden con los locales (`curl -L` para el HTML).
  - Verificar: `tema-inicial.js` ya no figura en el manifiesto.
- [x] 7.2 Repetir en producción la medición de 6.2, con una cuenta `prueba-` real: iniciar sesión, pasar por Malla, Planificador y Mi avance, y cerrar sesión.
  - Anotar la tabla antes y después en `docs/PROGRESO.md`.
- [x] 7.3 Prueba del usuario en producción y su confirmación.

## Workflow follow-up

- Tras la confirmación del usuario: commit `barra-superior-estable: …` y archivar el cambio, sincronizando `barra-superior` y `acceso-vista` en `openspec/specs/`.
