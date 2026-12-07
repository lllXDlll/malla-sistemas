# Tareas: líneas de la cadena del curso seleccionado

## 1. Estilo de las líneas

- [x] 1.1 Pruebas primero en `front/test/lineas-svg.test.js`:
  - Reemplazar la aserción que espera `aprobada` para una arista de un aprobado fuera de la cadena (`new Set(['MA-181'])`): ahora es `atenuado`.
  - Con selección, una arista fuera de la cadena es `atenuado` aunque sea roja, de habilitado o de aprobado.
  - Con selección, una arista de la cadena que sale de un aprobado sigue `aprobada`; una roja de la cadena sigue `bloqueo`; una sin consecuencias es `cadena`.
  - Con selección de un electivo (cadena de un solo curso), ninguna arista queda resaltada.
  - Sin selección, las pruebas de prioridad actuales siguen pasando sin cambios.
  - Verificar: las pruebas nuevas fallan antes del cambio.
- [x] 1.2 Cambiar `estiloArista` en `front/public/js/ui/lineas-svg.js` según design.md D1 y actualizar su comentario de prioridad.
  - Verificar: `npm test` en verde (back y front).

## 2. Verificación en el navegador

- [x] 2.1 Repetir la reproducción local (`scratchpad/lin/repro.mjs`) con los semestres 1 a 4 aprobados:
  - Seleccionar IS-581: 0 líneas `aprobada` fuera de su cadena, y las de su cadena que salen de un aprobado siguen verdes.
  - Seleccionar IS-882: 0 líneas `aprobada` ni `cadena`; las 33 atenuadas.
  - Cerrar el detalle: vuelven las 18 líneas verdes.
  - Desaprobar un curso y simular un desaprobado: el rojo se ve igual que antes, con y sin selección.
  - Captura en claro y en oscuro.
  - Verificar: la salida del script coincide con lo anterior.

## 3. Despliegue y cierre

- [x] 3.1 Desplegar el front (procedimiento F) y comparar el sha256 de `js/ui/lineas-svg.js` en producción con el local.
  - Verificar: hash igual.
- [x] 3.2 Anotar la prueba en `docs/PROGRESO.md`, con la tabla de antes y después de proposal.md.
  - Verificar: entrada nueva en el registro.
- [x] 3.3 Prueba del usuario en producción y su confirmación.

## Workflow follow-up

- Commit "lineas-cadena-seleccion: …" y archivar el cambio, sincronizando `cadena-prerrequisitos` y `consecuencias-cambio`.
