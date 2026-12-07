# Proposal

## Why

El proyecto `documentos/malla-sistemas` tiene la documentación completa (docs/01 a 08, malla oficial verificada, exportación de Stitch), pero todavía no tiene código, base de datos, despliegue ni control de versiones. El Sprint 1 (docs/06-SPRINTS.md) es la base de todo lo demás: sin el catálogo en D1, la API que lo lee y la malla visible en la URL pública, los sprints 2 a 5 no tienen sobre qué construir.

## What Changes

- Crear el repositorio git en `documentos/malla-sistemas` y publicarlo como repositorio **público** en GitHub (`malla-sistemas`), usando GitHub CLI instalado con winget. Antes del primer push se revisa que no haya secretos ni datos personales.
- Crear el monorepo según docs/01 secciones 2 y 5: `package.json` raíz con workspaces `back` y `front`, `package.json` de cada Worker (sin dependencias), `.gitignore`.
- Crear por MCP la base D1 `malla-sistemas-e07` (si no existe) y cargarla con el procedimiento M: tablas `cursos`, `prerrequisitos`, `requisitos_grado`, 62 cursos, 33 prerrequisitos y 3 requisitos de grado, desde docs/03-DATOS.md.
- Reescribir `back/migrations/0001_catalogo.sql` y `back/seed/plan_2018.sql`. Sacar las versiones viejas de `0002_cuentas.sql` y `0003_progreso.sql`, que no corresponden al esquema actual y se escriben en el Sprint 3.
- Implementar el back `malla-api-e07`: `shared` (errores de dominio, router, respuestas, mapeo de errores) y el módulo `catalogo` con sus 4 capas y las rutas `GET /api/cursos`, `GET /api/cursos/:codigo`, `GET /api/requisitos`.
- Implementar el Worker del front `malla-front-e07`, que solo reenvía `/api/*` al back por Service Binding y sirve los assets.
- Adaptar la pantalla de malla de Stitch a `front/public/index.html` (Tailwind por CDN, sin datos incrustados) con la grilla de 10 semestres y el panel de detalle.
- Desplegar ambos Workers por MCP (back privado, front público) y verificar D1, API y pantalla contra los valores esperados.
- Corregir en docs/05-HISTORIAS.md la verificación de HU15, que todavía dice 68 cursos (debe decir 62).

## Capabilities

### New Capabilities
- `catalogo-datos`: esquema D1 del catálogo, carga reproducible del Plan 2018 Reajustado y verificación por MCP (HU15, HU16).
- `catalogo-api`: endpoints de solo lectura del catálogo y su contrato JSON (HU13).
- `api-errores`: formato de error JSON, rutas inexistentes, métodos no permitidos y fallos internos (HU14).
- `malla-vista`: pantalla de la malla por semestre y panel de detalle de un curso (HU01, HU02).
- `despliegue-workers`: topología de dos Workers, reenvío `/api/*` por Service Binding y back sin URL pública.

### Modified Capabilities
- Ninguna (no hay specs previas en `openspec/specs/`).

## Impact

- Código nuevo: `back/src/**`, `back/test/**`, `front/src/index.js`, `front/public/**`, `front/test/**`, `package.json` (3), `.gitignore`.
- SQL: `back/migrations/0001_catalogo.sql` y `back/seed/plan_2018.sql` reescritos; `0002` y `0003` retirados hasta el Sprint 3.
- Cloudflare (por MCP, sin Wrangler): base D1 `malla-sistemas-e07`, Workers `malla-api-e07` y `malla-front-e07`, subdominio `workers.dev` del front.
- Herramientas del equipo: git y GitHub CLI (`gh`). El repositorio será público, así que todo lo que se suba queda visible.
- Docs: `docs/PROGRESO.md` (UUID, URL, fecha de compatibilidad, evidencias) y la corrección de HU15.
- Sin dependencias npm.
