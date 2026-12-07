# Propuesta: líneas de la cadena del curso seleccionado

## Why

Al seleccionar un curso en la malla de escritorio, las tarjetas que no son de su cadena se atenúan, pero las líneas que salen de un curso aprobado siguen en verde fuerte y encima de todo. Con avance, parece que "se resaltan todas las líneas" y no se distingue la cadena del curso elegido. Pasa igual con un electivo, que no tiene prerrequisitos: su cadena no tiene ninguna línea, y aun así siguen en verde todas las de los aprobados.

Reproducido en local con los semestres 1 a 4 aprobados (18 líneas salen de aprobados):

| Selección | Líneas de la cadena | Líneas en verde de aprobados | Atenuadas |
|---|---|---|---|
| Ninguna | — | 18 | — |
| IS-581 | 3 | 18 | 12 |
| IS-882 (electivo) | 0 | 18 | 15 |
| IS-882 sin avance | 0 | 0 | 33 (correcto) |

La causa es el orden de prioridad de `estiloArista` (`front/public/js/ui/lineas-svg.js`): la regla "sale de un aprobado → verde" se evalúa antes que la selección, así que esas líneas nunca se atenúan. Una prueba existente (`lineas-svg.test.js`) fija ese comportamiento. Las dos especificaciones chocan: `cadena-prerrequisitos` pide atenuar "el resto de las líneas" y `consecuencias-cambio` pide que toda línea de un aprobado sea verde.

## What Changes

- Mientras hay un curso seleccionado, toda línea que no une dos cursos de su cadena (el curso, sus antecesores y sus dependientes) se atenúa, sea verde de aprobado, verde de habilitado o roja.
- Las líneas de la cadena conservan su color de consecuencias: roja si está bloqueada, verde si sale de un aprobado, y el color de cadena en los demás casos. Así se sigue viendo qué parte de la cadena ya está aprobada.
- Sin selección no cambia nada: el verde de los aprobados y el rojo se ven como hoy.
- Las tarjetas no cambian: ya se atenúan así.

## Capabilities

### New Capabilities

(ninguna)

### Modified Capabilities

- `cadena-prerrequisitos`: nuevo requisito "Líneas fuera de la cadena seleccionada": la atenuación gana sobre el color de consecuencias fuera de la cadena, con escenarios con avance y con un electivo.
- `consecuencias-cambio`: "Verde de los cursos aprobados" agrega la excepción: mientras hay un curso seleccionado, la línea de un aprobado que no es de su cadena se ve atenuada.

## Impact

- Front: `public/js/ui/lineas-svg.js` (`estiloArista`) y su prueba `test/lineas-svg.test.js`. No cambian `main.js`, `ui/malla.js`, el back ni la API.
- Despliegue: un solo archivo del front (procedimiento F).
