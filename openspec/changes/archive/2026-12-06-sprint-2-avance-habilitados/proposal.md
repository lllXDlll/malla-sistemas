# Proposal

## Why

La malla del Sprint 1 solo muestra el plan; el estudiante todavía no puede decir qué cursos aprobó ni ver qué puede llevar. El Sprint 2 (`docs/06-SPRINTS.md`, 13 puntos, historias HU05, HU09, HU03 y HU06) le permite al invitado marcar su avance, ver qué cursos se habilitan y por qué otros están bloqueados, y seguir la cadena de prerrequisitos de un curso. Solo cambia el front: el back y D1 quedan como están.

## What Changes

- Dominio puro del navegador en `front/public/js/dominio/`:
  - `elegibilidad.js`: `creditosAprobados`, `evaluarCurso` y `evaluarMalla` (reglas R1 a R7).
  - `caminos.js`: `dependientes` y `antecesores` (R8 y R16).
  - `coherencia.js`: `aplicarCambio` y `semestreAprobable` (R13 a R15).
  - Además, una función nueva para depurar el avance guardado (ver design); su nombre se agrega antes a `docs/02-DOMINIO-MALLA.md`.
- Pruebas D01 a D13 y D24 a D33 con el catálogo de prueba de `docs/02` sección 4. Se escriben primero y se muestra que fallan.
- Persistencia del invitado:
  - `infraestructura/progreso-local.js` guarda en `localStorage` con la interfaz `listar`, `guardar` y `quitar`.
  - `aplicacion/marcar-estado.js` orquesta el cambio de estado, la cascada y el aprobado de semestre.
- Malla:
  - Cada tarjeta tiene un selector de 3 estados, deshabilitado en los cursos bloqueados.
  - Se muestran los motivos de bloqueo ("Falta IS-281", "Faltan 1 créditos (mínimo 63)") y "Volver a llevar" en los desaprobados.
  - Cada semestre tiene un botón para aprobarlo completo.
  - Un contador muestra los créditos aprobados.
- Cadena de prerrequisitos:
  - `ui/lineas-svg.js` dibuja líneas grises calculadas desde `prerrequisitos` y las recalcula al cambiar el tamaño de la ventana.
  - Al seleccionar un curso se resaltan sus antecesores y dependientes y se atenúa el resto. Cerrar el detalle quita la selección.
- Aviso de HU06: si sacar un curso de `aprobado` desmarca otros, se pide confirmación ("Continuar" o "Cancelar") antes de aplicar la cascada.
- El front se despliega por MCP con el procedimiento F. El back no se toca.
- Se actualiza la documentación: `docs/PROGRESO.md` (HU05, HU09, HU03 y HU06), `docs/02` con el nombre nuevo y `docs/07` si aparece algo dudoso.

## Capabilities

### New Capabilities
- `elegibilidad-cursos`: cálculo de la situación de cada curso (aprobado, habilitado o bloqueado) con sus motivos, y cómo se muestra en la malla (HU09).
- `registro-avance`: marcar cursos como pendiente, aprobado o desaprobado, el contador de créditos, el aprobado por semestre, la coherencia en cascada con su aviso y la persistencia del invitado (HU05 y HU06).
- `cadena-prerrequisitos`: líneas de prerrequisitos y resaltado de antecesores y dependientes del curso seleccionado (HU03).

### Modified Capabilities
(ninguna: el panel de detalle y la malla del Sprint 1 conservan sus requisitos; la selección y su cierre se especifican en `cadena-prerrequisitos`)

## Impact

- Código nuevo:
  - `front/public/js/dominio/` (3 archivos).
  - `aplicacion/marcar-estado.js`, `infraestructura/progreso-local.js` y `ui/lineas-svg.js`.
- Código modificado: `ui/malla.js`, `ui/detalle.js` (avisa al cerrarse), `main.js` e `index.html` (contador, diálogo de aviso tomado de `stitch/malla_aviso_al_desmarcar`).
- Pruebas nuevas en `front/test/dominio/`, `front/test/aplicacion/` y `front/test/infraestructura/`. Las pruebas de la UI cubren solo las funciones puras.
- Sin cambios en el back, en D1, en la API ni en `front/src/index.js`. Sin dependencias npm nuevas.
- Despliegue: solo el front (procedimiento F), con el mismo enlace a assets.
