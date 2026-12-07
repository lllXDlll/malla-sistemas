# Proposal

## Why

La malla ya muestra qué se puede llevar y qué se abre o se cierra con cada nota, pero el estudiante todavía no puede armar su matrícula. Tampoco puede buscar un curso, respaldar su avance o pasar a su cuenta lo que marcó como invitado. El Sprint 5 (HU10, HU11, HU12, HU20, HU08 y HU04 de `docs/05-HISTORIAS.md`) cierra esos huecos. El usuario pidió incluir las seis historias, también las opcionales.

## What Changes

- **Dominio** (pruebas D17 a D21 y D34 de `docs/02-DOMINIO-MALLA.md`, escritas primero y vistas fallar; D09 y D10 ya existen y pasan):
  - `validarCarga` (R11) en el nuevo `dominio/carga.js`.
  - Búsqueda que ignora mayúsculas y tildes, en el nuevo `dominio/busqueda.js`.
  - Lectura y armado del respaldo JSON, en el nuevo `dominio/respaldo.js`.
- **Planificador** (HU10, HU11 y HU12):
  - Página nueva `planificador.html`, adaptada de `stitch/planificador_de_matr_cula`.
  - A la izquierda, los cursos que el estudiante puede llevar (habilitados, también los desaprobados). A la derecha, su carga.
  - Debajo, la casilla "Fui invicto el semestre anterior", el total, el máximo y los mensajes:
    - "Excede el máximo de 22" (o de 26 con invicto).
    - "Por debajo del mínimo de 12 créditos".
    - "<código> no está habilitado".
    - "Solo puedes llevar un electivo por semestre".
  - La etiqueta "No exonerable" en IS-480, IS-482, IS-581, IS-582 e IS-589 dentro de la carga.
  - La carga y la casilla son una simulación: no se guardan en ningún lado.
- **Electivos opcionales** (HU11): con 3 electivos aprobados, los demás electivos muestran "Opcional" en la malla y en el planificador.
- **Buscar y filtrar** (HU04):
  - En la malla, un buscador por código o nombre y los filtros Todos, Electivos, General, Específico y Especialidad, adaptados de `stitch/malla_curricular`.
  - Los cursos que no coinciden se ocultan, también sus líneas. Sin coincidencias se ve un estado "sin resultados".
  - "Limpiar" también borra la búsqueda y el filtro.
- **Exportar e importar** (HU08): sección "Respaldo de tu avance" en Mi avance, adaptada de `stitch/mi_avance`.
  - "Exportar" descarga `avance-malla.json`.
  - "Importar" reemplaza el avance por el del archivo y aplica R14. Avisa qué códigos ignoró y qué cursos quedaron pendientes.
  - Funciona igual con sesión y sin ella.
- **Subir el avance del invitado** (HU20):
  - Back: endpoint `POST /api/progreso/importar` en el módulo `progreso`, con un máximo de 2 consultas a D1 (ver `docs/04-API.md`).
  - Front: al abrir la malla con sesión y con avance de invitado, aparece "¿Subir tus N cursos marcados a tu cuenta?", adaptado de `stitch/malla_subir_avance`.
  - Al aceptar, se juntan los dos avances (en los cursos repetidos manda la cuenta), se aplica R14, se envían solo las filas nuevas y se borra el avance local.
- **Navegación**: enlace "Planificador" en todas las páginas.
- **Despliegue**: el back (procedimiento B) y después el front (procedimiento F).
- **Fuera de alcance**:
  - Guardar la carga del semestre.
  - Sincronizar la casilla de inglés con la cuenta (P09 sigue abierto).
  - Explicar qué significa "No exonerable" (P06: solo la etiqueta).

## Capabilities

### New Capabilities

- `planificador-carga`: armar la carga del semestre con cursos habilitados, total y límites de créditos (incluido "invicto"), un solo electivo y la etiqueta de no exonerable.
- `busqueda-malla`: buscar cursos por código o nombre y filtrarlos por tipo o electivo en la malla.
- `respaldo-avance`: exportar el avance a un archivo JSON e importarlo para restaurarlo.

### Modified Capabilities

- `progreso-api`: nueva ruta `POST /api/progreso/importar`, que agrega solo los cursos que la cuenta no tiene e informa los ignorados.
- `registro-avance`: al abrir la malla con sesión y con avance de invitado, se ofrece subirlo a la cuenta.
- `elegibilidad-cursos`: la marca `opcional` de los electivos se ve como "Opcional" en la malla y en el planificador.
- `avance-grado`: la navegación suma el enlace "Planificador". La sección de respaldo de Mi avance queda en `respaldo-avance`.

## Impact

- **Front** (`documentos/malla-sistemas/front/public`):
  - Nuevos:
    - `planificador.html` y `js/planificador-main.js`.
    - `js/dominio/carga.js`, `js/dominio/busqueda.js` y `js/dominio/respaldo.js`.
    - `js/aplicacion/armar-carga.js`, `js/aplicacion/importar-avance.js` y `js/aplicacion/subir-avance.js`.
    - `js/ui/planificador.js`, `js/ui/respaldo.js` y `js/ui/subir-avance.js`.
  - Cambian:
    - `js/infraestructura/progreso-local.js`: agrega `vaciar()`.
    - `js/infraestructura/progreso-remoto.js`: agrega `importar(filas)`.
    - `js/ui/malla.js`: buscador, filtros, "sin resultados" y "Opcional".
    - `js/ui/lineas-svg.js`: no dibuja líneas hacia tarjetas ocultas.
    - `js/main.js` y `js/avance-main.js`.
    - `index.html`, `acceso.html` y `avance.html`.
  - Pruebas nuevas en `front/test/dominio/`, `front/test/aplicacion/`, `front/test/infraestructura/` y `front/test/`.
- **Back** (`documentos/malla-sistemas/back`):
  - Nuevo `src/modules/progreso/application/importar-progreso.js`.
  - Cambian el repositorio D1 de progreso (inserción múltiple que ignora los existentes), las rutas y el `index.js` del módulo.
  - Pruebas nuevas en `back/test/progreso/`.
  - Sin migraciones: la tabla `progreso` ya alcanza.
- **Cloudflare**: una versión nueva de `malla-api-e07` y otra de `malla-front-e07`.
- **Docs**:
  - `docs/PROGRESO.md`: las seis historias.
  - `docs/01-ARQUITECTURA.md`: árbol de archivos.
  - `docs/04-API.md`: límite de filas de la importación.
  - `front/AGENTS.md`: la tabla de colores todavía describe "Camino abierto", que se quitó en el Sprint 4.
- **Dependencias**: ninguna nueva.
