# Proposal

## Why

Hoy la malla dice qué está habilitado o bloqueado, pero no muestra el efecto de un cambio. El estudiante no ve qué se le abre al aprobar un curso ni qué pierde si lo desaprueba, y tampoco cuánto le falta para el grado. El Sprint 4 (HU21, HU22 y HU07 de `docs/05-HISTORIAS.md`) hace visibles esas consecuencias para que pueda decidir antes de matricularse. Solo cambia el front.

## What Changes

- **Dominio** (pruebas D14, D15, D16, D22 y D23 de `docs/02-DOMINIO-MALLA.md`, escritas primero y vistas fallar):
  - `caminosAlAprobar` (R9) en `dominio/caminos.js`.
  - `consecuenciasAlDesaprobar` (R10) en `dominio/caminos.js`.
  - `avanceGrado` (R12) en `dominio/avance-grado.js`.
- **Verde al aprobar** (HU21):
  - Al aprobar un curso, los cursos de `seHabilitan` se ven en verde intenso con candado abierto y "Se habilita".
  - Los de `porCreditos` agregan "Alcanzaste N créditos".
  - Los de `caminoAbierto` se ven en verde claro con "Camino abierto".
  - Las líneas afectadas se pintan en verde continuo: gruesas hacia un curso que se habilita y finas hacia un camino abierto.
  - El verde dura hasta hacer clic en otro curso o en el botón nuevo "Limpiar".
- **Rojo al desaprobar** (HU22):
  - Mientras un curso X esté desaprobado, sus dependientes se ven en rojo con candado cerrado y "Bloqueado por X", y sus líneas en rojo discontinuo. También al recargar.
  - Al marcarlo como desaprobado aparece el aviso "Se bloquean N cursos (M créditos)", que se puede cerrar.
- **Simular desaprobado** (HU22): botón en el panel de detalle (`aplicacion/simular-desaprobado.js`) que muestra el mismo rojo y el mismo aviso sin guardar nada.
- **Mi avance** (HU07, opcional, incluido a pedido del usuario):
  - Página `avance.html`, adaptada de `stitch/mi_avance`, con 3 barras (obligatorias, electivas e idioma) calculadas con `GET /api/requisitos`.
  - Casilla "Idioma inglés acreditado" guardada en localStorage, también con cuenta (defecto de P09).
  - Enlace "Mi avance" en la barra de navegación.
- **Despliegue**: solo el front (procedimiento F). El back no cambia.
- Fuera de alcance:
  - Planificador, filtros y búsqueda (Sprint 5).
  - Exportar e importar el avance (HU08, Sprint 5). Los botones de `stitch/mi_avance` no se copian.
  - Guardar la casilla de inglés en la cuenta (P09 sigue abierto).

## Capabilities

### New Capabilities

- `consecuencias-cambio`: cálculo y vista de lo que se libera al aprobar y lo que se bloquea al desaprobar, incluidos el aviso, "Limpiar" y la simulación desde el detalle.
- `avance-grado`: cálculo del avance por categoría de grado y la página "Mi avance" con sus barras y la casilla de inglés.

### Modified Capabilities

- `cadena-prerrequisitos`: las líneas dejan de ser siempre grises. Se pintan en verde o en rojo cuando hay consecuencias a la vista.
- `elegibilidad-cursos`: un curso bloqueado por un desaprobado muestra "Bloqueado por X" en lugar de sus motivos.

## Impact

- **Front** (`documentos/malla-sistemas/front/public`):
  - Nuevos:
    - `avance.html` y `js/avance-main.js`.
    - `js/dominio/avance-grado.js`.
    - `js/aplicacion/simular-desaprobado.js`.
    - `js/infraestructura/ingles-local.js`.
    - `js/ui/avance.js` y `js/ui/consecuencias.js` (aviso de bloqueo).
  - Cambian:
    - `js/dominio/caminos.js`.
    - `js/aplicacion/marcar-estado.js`: el modelo trae los bloqueados por desaprobado.
    - `js/infraestructura/catalogo-api.js`: agrega `listarRequisitos`.
    - `js/ui/malla.js`, `js/ui/lineas-svg.js` y `js/ui/detalle.js`.
    - `js/main.js`.
    - `index.html` (aviso, "Limpiar" y enlace "Mi avance") y `acceso.html` (enlace "Mi avance").
  - Pruebas nuevas en `front/test/dominio/`, `front/test/aplicacion/` y `front/test/`.
- **Back**: sin cambios. `GET /api/requisitos` ya existe.
- **Cloudflare**: una versión nueva de `malla-front-e07`.
- **Docs**:
  - `docs/PROGRESO.md`: HU21, HU22 y HU07.
  - `docs/01-ARQUITECTURA.md`: árbol con `avance-main.js`, `ingles-local.js` y `ui/consecuencias.js`.
  - `docs/07-PENDIENTES.md`: P09 con su defecto aplicado.
- **Dependencias**: ninguna nueva.
