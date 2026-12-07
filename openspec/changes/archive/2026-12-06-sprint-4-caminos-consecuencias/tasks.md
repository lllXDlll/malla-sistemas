# Tasks

## 1. Dominio (4.1, 4.2)

- [x] 1.1 Escribir las pruebas D14, D15 y D16 en `front/test/dominio/caminos.test.js`, y D22 y D23 en el nuevo `front/test/dominio/avance-grado.test.js`, con `catalogo-prueba.js` y los requisitos de `docs/03-DATOS.md` sección 4. Verificar con `npm test -w front` que las 5 fallan, y mostrar la salida al usuario.
- [x] 1.2 Implementar `caminosAlAprobar` y `consecuenciasAlDesaprobar` en `dominio/caminos.js`, con la función interna de aristas (design D1). Verificar que D14, D15 y D16 pasan, con el orden exacto de listas y aristas, y que las pruebas anteriores siguen pasando.
- [x] 1.3 Crear `dominio/avance-grado.js` con `avanceGrado` (R12, design D1). Verificar que D22 y D23 pasan. Sumar pruebas para:
  - Un electivo desaprobado no cuenta.
  - Una categoría desconocida da 0 sin error.
- [x] 1.4 Commit y push del grupo.

## 2. Aplicación (4.4)

- [x] 2.1 En `aplicacion/marcar-estado.js`, agregar a `modelo()` los campos `bloqueadosPor` y `aristasRojas`, y exponer `caminosAlAprobar(codigo)` (sobre los estados actuales) y `cursos()` (design D2 y D3). Verificar con pruebas:
  - Con IS-482 desaprobado, `bloqueadosPor` es `{ IS-581: [IS-482], IS-582: [IS-482] }`.
  - Con dos desaprobados que bloquean el mismo curso, `bloqueadosPor` nombra a los dos.
  - `caminosAlAprobar` da D14 antes de confirmar.
  - Tras un guardado revertido, el modelo vuelve a los valores anteriores.
- [x] 2.2 Crear `aplicacion/simular-desaprobado.js` (design D4). Verificar con pruebas:
  - Devuelve D16.
  - Un progreso falso que falla si lo llaman no recibe ninguna llamada.
  - `marcador.estados()` no cambia.
- [x] 2.3 Commit y push del grupo.

## 3. Malla: verde, rojo, aviso y Limpiar (4.3, 4.4)

- [x] 3.1 En `ui/lineas-svg.js`, agregar `estiloArista` y los estilos `habilita`, `camino` y `bloqueo`, y los métodos `mostrarConsecuencias` y `quitarConsecuencias` (design D6). Verificar con pruebas en `test/lineas-svg.test.js`:
  - Una arista hacia un curso de `seHabilitan` es `habilita`; hacia un camino abierto es `camino`; en `aristasRojas` es `bloqueo`.
  - El rojo gana sobre el verde y el verde sobre la cadena.
- [x] 3.2 Crear `ui/consecuencias.js` con `textoAvisoBloqueo` y `crearAvisoBloqueo` (design D7). En `index.html`, agregar:
  - La región del aviso, adaptada de `stitch/malla_consecuencia_al_desaprobar` (`role="alert"`, oculta).
  - El botón "Limpiar", adaptado de `#btn-clear-filters`.
  - El enlace "Mi avance" en la navegación.

  Verificar con pruebas los textos "Se bloquean 2 cursos (6 créditos)", "Se bloquea 1 curso (3 créditos)", "No se bloquea ningún curso" y el prefijo "Simulación: ".
- [x] 3.3 En `ui/malla.js`, aplicar la prioridad de estilos y los pies de tarjeta de design D5:
  - Rojo de la simulación, aprobado, rojo real, verde intenso, verde claro, desaprobado, bloqueado y normal.
  - "Bloqueado por X, Y", "Se habilita", "Alcanzaste N créditos" y "Camino abierto" con sus motivos.
  - Íconos `lock` y `lock_open`, y el texto `sr-only`.

  Agregar `mostrarConsecuencias` y `quitarConsecuencias`. Verificar con pruebas de las funciones puras de texto y, sobre un DOM simulado como en `malla.test.js` si es viable, que IS-582 muestra "Bloqueado por IS-482" y no "Falta IS-581".
- [x] 3.4 En `ui/detalle.js`, agregar el botón "Simular desaprobado" (de `stitch/malla_detalle_abierto`) con el callback `alSimular`. En `main.js`, conectar:
  - El verde al aprobar desde el selector.
  - El aviso al desaprobar.
  - La simulación.
  - "Limpiar".
  - El fin del verde y de la simulación con un clic en una tarjeta, al cerrar el detalle o con otro cambio.
  - La limpieza en el camino de error de `guardar`.

  Verificar en Chrome sin interfaz, contra un servidor estático con la API simulada:
  - Aprobar IS-182 deja IS-281 en verde intenso con "Se habilita", IS-282 en verde claro con "Camino abierto", la línea IS-182→IS-281 con `data-resalte="habilita"` y la línea IS-281→IS-282 con `camino`.
  - "Limpiar" quita el verde.
  - Desaprobar IS-482 (con su cadena habilitada) muestra "Se bloquean 2 cursos (6 créditos)", IS-581 e IS-582 en rojo con "Bloqueado por IS-482" y sus líneas `bloqueo`. Al recargar sigue el rojo sin el aviso, y al aprobarlo el rojo desaparece.
  - "Simular desaprobado" en IS-482 no envía ningún PUT ni DELETE y termina al cerrar el detalle.
  - Con sesión, un PUT que falla quita el verde.
  - Vista móvil sin líneas, con textos y colores.
  - Sin errores de consola.
- [x] 3.5 Commit y push del grupo.

## 4. Mi avance (4.5)

- [x] 4.1 Extender `infraestructura/catalogo-api.js` con `listarRequisitos()` y crear `infraestructura/ingles-local.js` (design D8). Verificar con pruebas usando un `fetch` falso y un almacén falso:
  - `listarRequisitos` devuelve las 3 filas.
  - La casilla se lee y se guarda.
  - Si el almacén falla, la casilla sigue en memoria sin errores.
- [x] 4.2 Copiar `stitch/mi_avance/code.html` a `front/public/avance.html`:
  - Quitar la configuración repetida de Tailwind y usar `js/tailwind-config.js`.
  - Quitar la barra "Extracurriculares" y los botones Exportar e Importar.
  - Navegación con "Malla" y "Mi avance" (`aria-current`).
  - Barra de sesión con los `data-sesion-*` de `index.html`.
  - Estados de carga y error con "Reintentar".
  - Casilla "Idioma inglés acreditado" con su `<label>` y la nota "Se guarda en este navegador".
  - Atributos `data-*`.

  Crear `ui/avance.js` con `textoBarra` y `js/avance-main.js`. Agregar el enlace "Mi avance" en `acceso.html`. Verificar con pruebas de `textoBarra`:
  - "0 de 56 cursos · 0 de 202 créditos" y 0 %.
  - Electivas completas con "Completo".
  - Idioma "6 de 6 créditos".
- [x] 4.3 Verificar `avance.html` en Chrome sin interfaz, contra el servidor con la API simulada:
  - Sin avance, las 3 barras están en 0.
  - Con IS-182 e IS-281 aprobados, obligatorias muestra 2 cursos y 7 créditos.
  - Al marcar la casilla, idioma pasa a 6 de 6 con "Completo" y sigue marcada al recargar.
  - El contador de la malla no cambia.
  - Con `/api/requisitos` fallando aparece el error y "Reintentar" recupera.
  - Con sesión simulada usa el progreso remoto y muestra el nombre.
  - Vista móvil revisada.
  - Sin errores de consola.
- [x] 4.4 Actualizar `docs/01-ARQUITECTURA.md` (árbol con `avance-main.js`, `ingles-local.js` y `ui/consecuencias.js`) y `docs/07-PENDIENTES.md` (P09 con su defecto aplicado, sin marcarlo como resuelto). Verificar que `npm test` pasa. Commit y push del grupo.

## 4b. Ajuste tras la primera demo

- [x] 4b.1 Actualizar specs y design (verde solo para `seHabilitan`; aprobados y sus líneas en verde fijo; sin "Camino abierto").
- [x] 4b.2 En `ui/malla.js`, `ui/lineas-svg.js`, `main.js` e `index.html`: quitar el estilo `camino`, pintar el aprobado en verde fijo, agregar el estilo de línea `aprobada` para toda arista que sale de un aprobado y cambiar la leyenda. Actualizar las pruebas y verificar en Chrome sin interfaz.
- [x] 4b.3 Commit, push y volver a desplegar el front.

## 5. Despliegue y demo (4.6)

- [x] 5.1 Desplegar el front (procedimiento F) tras `npm test`. Verificar:
  - Los hashes servidos de `index.html`, `avance.html` y `js/main.js` son iguales a los locales.
  - `/avance` da 200 (o `/avance.html` da 307 a `/avance`).
  - `/api/cursos` da 200 y `/api/requisitos` da 200 con 3 filas.
- [x] 5.2 Verificación del usuario en la URL pública (demo del sprint):
  - Al aprobar IS-182, IS-281 queda en verde intenso; tras "Limpiar", IS-182 y su línea a IS-281 siguen verdes.
  - Al desaprobar IS-482, IS-581 e IS-582 quedan en rojo con el aviso "Se bloquean 2 cursos (6 créditos)".
  - "Simular desaprobado" muestra el mismo efecto sin guardar.
  - En Mi avance, marcar la casilla de inglés completa idioma.
  - Anotar la confirmación. Confirmado por el usuario el 2026-12-07 (con líneas verdes más llamativas, commit 4bb0132).
- [x] 5.3 Cerrar la documentación:
  - `docs/PROGRESO.md`: HU21, HU22 y HU07 hechas, y entrada de cierre del Sprint 4.
  - `docs/05-HISTORIAS.md`: casillas de las tres historias marcadas.
  - Commit y push.

## Workflow follow-up

- Archivar el cambio (`/openspec-archive-change`) cuando el usuario confirme la demo, sincronizando las specs `consecuencias-cambio`, `avance-grado`, `cadena-prerrequisitos` y `elegibilidad-cursos`.
