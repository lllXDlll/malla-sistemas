# Design

## Context

- Proyecto en `documentos/malla-sistemas`. Hoy solo tiene documentación (`AGENTS.md`, `back/AGENTS.md`, `front/AGENTS.md`, `docs/`), la exportación de Stitch en `stitch/` y SQL viejos en `back/migrations/` y `back/seed/`. No hay código, ni `package.json`, ni git.
- La arquitectura, el contrato de la API, el esquema y los procedimientos MCP (M, B, F) ya están cerrados en docs/01, 03 y 04. Este diseño no los repite: decide lo que esos documentos dejan abierto para el Sprint 1.
- Restricciones: todo lo de Cloudflare por el MCP `cloudflare` (sin Wrangler ni entorno local de Workers); sin dependencias npm; Node ≥22 solo para pruebas; `stitch/` no se modifica.
- La raíz de OpenSpec es `final zapata/`, fuera de la carpeta del proyecto.
- Herramientas presentes: git 2.54 y winget. GitHub CLI no está instalado.

## Goals / Non-Goals

**Goals:**
- Repositorio público en GitHub con un historial que empieza en el estado actual de los docs.
- Catálogo en D1, API del catálogo y malla visible en la URL pública, cada parte verificada antes de pasar a la siguiente.
- Pruebas automáticas para todo lo que no depende de Cloudflare (dominio, casos de uso, router, mapeo de errores, reenvío del front, cliente de la API).

**Non-Goals:**
- Cuentas, progreso, Turnstile, estados de los cursos, líneas SVG y resaltado de cadenas (sprints 2 a 5).
- Pruebas automáticas del DOM: la pantalla se verifica a mano en el navegador.
- CI en GitHub Actions o despliegue automático desde GitHub: el despliegue sigue siendo por MCP.

## Decisions

### 1. Repositorio en `documentos/malla-sistemas`, público, creado con `gh`
- La raíz del repositorio es la carpeta del proyecto, porque docs/01 sección 2 define `malla-sistemas/` como raíz del monorepo y `stitch/` "en la raíz del repositorio".
- Se instala GitHub CLI con `winget install --id GitHub.cli`. El usuario inicia sesión él mismo con `gh auth login` (flujo interactivo en el navegador); el agente nunca ve ni guarda el token.
- Se crea con `gh repo create malla-sistemas --public --source . --push`.
- Alternativa descartada: crear el repo en la web y pasar la URL. Funciona igual, pero `gh` además permite revisar el estado del repo desde la terminal en los sprints siguientes.
- La carpeta `openspec/` queda fuera del repositorio (está en `final zapata/`). Se acepta: los artefactos de planificación son del flujo de trabajo, no del producto. Si el usuario quiere versionarlos, se moverán en otro cambio.

### 2. Revisión antes del primer push (el repo es público)
- Se busca en todo lo que se va a subir: correos (`@`), palabras como `token`, `secret`, `password`, `api_key` con valor, UUIDs de cuenta. El UUID de la base D1 no es secreto, pero tampoco hace falta en el código: vive solo en `docs/PROGRESO.md` y en la metadata del despliegue.
- Se revisa `git config user.email`. Si es un correo personal o institucional, se propone al usuario usar el correo `noreply` de GitHub para este repositorio (`git config --local user.email`), porque el correo de cada commit queda público.
- Se agrega `.gitattributes` con `* text=auto eol=lf` para que los archivos tengan el mismo contenido en Windows y en el despliegue (el hash del manifiesto de assets depende de los bytes).

### 3. Historial y commits
- Primer commit: el estado actual (docs, `stitch/`, AGENTS, SQL viejos), antes de cualquier cambio del sprint. Así el retiro de los SQL viejos y cada tarea quedan visibles en el historial.
- Un commit por grupo de tareas verificado, mensaje en español en forma imperativa, con la línea de coautoría que indique el entorno. Push al terminar cada grupo.
- Rama única `main`; no hay revisión por PR en este sprint.

### 4. SQL viejos `0002_cuentas.sql` y `0003_progreso.sql`
- El procedimiento M ejecuta todos los archivos de `back/migrations/` en orden. Si quedaran, se aplicarían en el Sprint 1 con un esquema viejo y luego quedarían registrados en `d1_migrations`, lo que impediría aplicar la versión correcta en el Sprint 3.
- Decisión: se eliminan del árbol de trabajo en este sprint (quedan en el historial de git). El Sprint 3 los vuelve a escribir desde docs/03.
- Alternativa descartada: reescribirlos ya. Adelantaría trabajo del Sprint 3 y crearía tablas que nadie usa todavía.

### 5. Una sola consulta para `GET /api/cursos`
- `cursos LEFT JOIN prerrequisitos`, agrupado por curso, con `json_group_array(p.requiere) FILTER (WHERE p.requiere IS NOT NULL)` y orden por `semestre, codigo`. El `FILTER` evita el `[null]` que da `json_group_array` en cursos sin prerrequisitos; si D1 lo rechazara, se usa `CASE WHEN COUNT(p.requiere) = 0 THEN '[]' ELSE json_group_array(p.requiere) END`.
- El repositorio convierte `electivo` y `no_exonerable` de 0/1 a booleanos y `creditos_minimos` a `creditosMinimos` (docs/03 sección 3). El dominio y la API solo ven el formato de docs/02.
- `GET /api/cursos/:codigo` usa una consulta para el curso (con sus prerrequisitos) y otra para `desbloquea`. Dos consultas es aceptable en una ruta de un solo curso.
- El caso de uso recibe el repositorio por parámetro. La prueba de "una sola consulta" cuenta las llamadas al repositorio falso; que el SQL sea realmente uno se ve en el código del repositorio D1 y se comprueba con `curl` tras desplegar.

### 6. Integridad referencial
- D1 aplica las claves foráneas por defecto. La prueba de HU15 (prerrequisito con `XX-999`) se hace por MCP con una inserción que debe fallar; como la base rechaza la fila, no queda nada que limpiar y no hace falta permiso para borrar.

### 7. Pruebas del front sin DOM
- Se prueban con `node --test`: el Worker del front (`src/index.js`) con bindings falsos (`/api/*` va a `API`, el resto a `ASSETS`), `api-cliente.js` y `catalogo-api.js` con un `fetch` falso (éxito, error JSON, error de red), y la función pura que agrupa cursos por semestre.
- Esa función vive en `ui/malla.js` como exportación sin DOM. Si crece, se mueve al dominio en el Sprint 2.
- La pantalla (10 columnas, colores, móvil, panel, Esc) se verifica a mano en el navegador; el usuario lo confirma.

### 8. Pantalla de Stitch
- Se usa el mapeo ya escrito en `front/AGENTS.md`: `stitch/malla_curricular` es la base de `index.html`; el panel sale de `malla_detalle_abierto` y los estados de carga y error de `malla_estados_de_la_p_gina`. Igual se muestra el inventario al usuario y se le pide confirmación antes de adaptar, como dice la tarea 1.8.
- Tailwind por CDN; su configuración va a `public/js/tailwind-config.js`, cargada después del script del CDN.
- Se aplican las adaptaciones de `front/AGENTS.md`: quitar `COURSES`, `PREREQS` y `COLS` incrustados, enlaces reales, créditos por semestre calculados, `min-h-screen`. Las partes de sprints futuros (selector de estado, filtros, líneas) se dejan fuera o inertes, sin datos.

### 9. Despliegue por MCP
- Se siguen los procedimientos B y F de docs/01 sección 6 sin cambios. `compatibility_date` es la fecha del primer despliegue, la misma en ambos Workers, anotada en `docs/PROGRESO.md`.
- Primero un front provisional (tarea 1.7) para probar la API por el reenvío; luego el front con la pantalla de Stitch (tarea 1.8).

## Risks / Trade-offs

- [Repo público expone datos personales o secretos] → revisión de la decisión 2 antes del primer push y antes de cada push; los secretos nunca se escriben en archivos (el único del proyecto, `TURNSTILE_SECRET`, llega en el Sprint 3 y vive solo en el Worker).
- [Git dentro de OneDrive: la sincronización puede bloquear o duplicar archivos de `.git`] → hacer commits con OneDrive sin conflictos pendientes; si aparecen archivos duplicados en `.git`, pausar la sincronización durante el trabajo. El respaldo real pasa a ser GitHub.
- [`gh auth login` es interactivo y no se puede hacer desde el agente] → el usuario lo ejecuta en su terminal (o con `! gh auth login` en la sesión) y el agente solo verifica con `gh auth status`.
- [La llamada `execute` del MCP con todos los archivos queda demasiado grande] → dividir la subida de assets en grupos, como permite el procedimiento F.
- [El hash del manifiesto (SHA-256 truncado a 32 hex) no es el que espera Cloudflare] → es el riesgo anotado en la memoria del proyecto; se comprueba en el primer despliegue del front y, si falla, se consulta la documentación de "Direct upload" con la herramienta `docs` del MCP antes de reintentar.
- [Los SQL viejos se borran del árbol] → quedan en el primer commit; se pueden recuperar con git.

## Migration Plan

1. Instalar `gh`, iniciar sesión (usuario), `git init`, `.gitattributes`, `.gitignore`, revisión de privacidad, primer commit, crear el repo público y hacer push.
2. Tareas del sprint en el orden de docs/06 (1.1 a 1.9), cada una con su verificación, commit y push.
3. Vuelta atrás: el código se revierte con git. En Cloudflare, cada subida de Worker crea una versión nueva; si una versión falla, se vuelve a subir la anterior desde el commit previo. No se borra nada en Cloudflare sin permiso.

## Open Questions

- Nombre de usuario de GitHub y si el repo va en la cuenta personal o en una organización: se ve con `gh auth status` al iniciar sesión; no cambia el plan.
