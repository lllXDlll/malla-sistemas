# Tasks

Todas las rutas son relativas a `documentos/malla-sistemas/`. Después de cada verificación, detenerse y mostrar el resultado al usuario (prompt de inicio del Sprint 1).

## 1. Control de versiones

- [x] 1.1 Instalar GitHub CLI con `winget install --id GitHub.cli` y verificar con `gh --version`.
- [x] 1.2 Pedir al usuario que ejecute `gh auth login` (con `! gh auth login` en la sesión o en su terminal) y verificar con `gh auth status`, mostrando solo la cuenta, sin el token.
- [x] 1.3 Revisar `git config user.email`; si es un correo personal o institucional, proponer al usuario el correo `noreply` de GitHub con `git config --local user.email` y verificar el valor que quede.
- [x] 1.4 Ejecutar `git init -b main`, crear `.gitignore` (`node_modules/`) y `.gitattributes` (`* text=auto eol=lf`); verificar con `git status` que aparecen los archivos esperados.
- [x] 1.5 Revisar privacidad antes de subir: buscar correos, `token`, `secret`, `password` y `api_key` con valor en todos los archivos a versionar; verificar que no hay resultados o que los que hay se explican (texto de los docs) y mostrarlos al usuario.
- [x] 1.6 Hacer el primer commit con el estado actual (docs, `stitch/`, AGENTS, SQL viejos) y crear el repo público con `gh repo create malla-sistemas --public --source . --push`; verificar con `gh repo view --web` (o mostrando la URL) que el repo existe y tiene el commit.

## 2. Cuenta y base D1 (tareas 1.1 y 1.2 del sprint)

- [x] 2.1 Con el MCP, ejecutar `whoami` y listar las bases D1 (solo lectura); si hay varias cuentas, preguntar cuál usar. Verificar mostrando el nombre de la herramienta MCP y el resultado resumido, sin el correo completo.
- [x] 2.2 Buscar `malla-sistemas-e07`; si no existe, crearla por MCP. Anotar el UUID en `docs/PROGRESO.md` y verificar pidiendo al usuario que lo compare con el panel de Cloudflare.

## 3. Monorepo (tarea 1.3)

- [x] 3.1 Crear `package.json` raíz (`"type": "module"`, workspaces `back` y `front`, script `test` que corre back y luego front) y los `package.json` de `back/` y `front/` con `node --test "test/**/*.test.js"`, sin dependencias.
- [x] 3.2 Crear `front/src/index.js` (solo reenvío: `/api/*` a `env.API`, el resto a `env.ASSETS`) con su prueba en `front/test/` usando bindings falsos, y un `back/src/index.js` mínimo que responde 404 JSON fuera de `/api/`, con su prueba. Verificar que `npm test` en la raíz pasa.
- [x] 3.3 Commit y push del monorepo; verificar con `git log --oneline -1` y `git status` limpio.

## 4. Datos del catálogo (tarea 1.4, HU15)

- [x] 4.1 Eliminar `back/migrations/0002_cuentas.sql` y `back/migrations/0003_progreso.sql` (quedan en el primer commit; se reescriben en el Sprint 3) y verificar con `ls back/migrations` que solo queda `0001`.
- [x] 4.2 Reescribir `back/migrations/0001_catalogo.sql` desde docs/03 sección 2 (`cursos`, `prerrequisitos`, `requisitos_grado`, índice sobre `prerrequisitos.requiere`, todo con `IF NOT EXISTS`) y `back/seed/plan_2018.sql` desde las secciones 4 a 6 con `INSERT OR IGNORE`. Verificar con un script de Node en el scratchpad que el seed tiene 62 cursos, 33 prerrequisitos y 3 requisitos y que coincide con las tablas de docs/03.
- [x] 4.3 Aplicar el procedimiento M por MCP y verificar con `d1_studio` los conteos de docs/03 sección 7 (62, 33, 3, tabla por tipo, IS-582←IS-581, IS-482←IS-481, 202 créditos).
- [x] 4.4 Aplicar el procedimiento M una segunda vez y verificar que no hay errores, que los conteos no cambian y que `d1_migrations` tiene una sola fila por migración.
- [x] 4.5 Por MCP, intentar insertar un prerrequisito con `XX-999` y verificar que falla por clave foránea y que `prerrequisitos` sigue en 33.
- [x] 4.6 Corregir en docs/05-HISTORIAS.md la verificación de HU15 (dice 68 cursos; debe decir 62), anotar HU15 en `docs/PROGRESO.md`, y hacer commit y push.

## 5. Shared del back (tarea 1.5, HU14)

- [x] 5.1 Escribir primero las pruebas de `back/src/shared/` (errores de dominio, router con 404 y 405 + `Allow`, respuestas JSON, mapeo de errores a HTTP con 500 genérico y `console.error`) y verificar que fallan.
- [x] 5.2 Implementar `back/src/shared/errores-dominio.js` y `back/src/shared/http/` (router, respuestas, mapeo de errores) y verificar que `npm test -w back` pasa.
- [x] 5.3 Commit y push; verificar `git status` limpio.

## 6. Módulo catálogo (tarea 1.6, HU13)

- [x] 6.1 Escribir primero las pruebas de los casos de uso (listar cursos, obtener curso con `desbloquea`, listar requisitos, curso inexistente → error de no encontrado, una sola llamada al repositorio en la lista) y de las rutas HTTP con repositorio falso; verificar que fallan.
- [x] 6.2 Implementar `back/src/modules/catalogo/` con sus capas `domain`, `application`, `infrastructure` (repositorio D1 con la consulta única de la decisión 5 del diseño y la conversión de 0/1 a booleanos) y `http`, más su `index.js` con `rutas`, `existeCurso` y `existenCursos`. Verificar que `npm test -w back` pasa.
- [x] 6.3 Conectar `catalogo` en `back/src/index.js` y verificar con `npm test` en la raíz y revisando que `env.DB` solo aparece en `back/src/modules/catalogo/infrastructure/`.
- [x] 6.4 Commit y push; verificar `git status` limpio.

## 7. Despliegue de la API (tarea 1.7, HU13, HU14)

- [x] 7.1 Desplegar el back con el procedimiento B y verificar por MCP que su subdominio `workers.dev` figura desactivado (`enabled: false`, `previews_enabled: false`).
- [x] 7.2 Desplegar el front con un `front/public/index.html` provisional (procedimiento F), activar su subdominio y anotar la URL y la `compatibility_date` en `docs/PROGRESO.md`. Verificar con `curl -I <url>/`.
- [x] 7.3 Probar con `curl -i` contra la URL del front: `/api/cursos` (62, IS-281 y LE-181, booleanos), `/api/cursos/IS-281`, `/api/cursos/XX-999` (404), `/api/requisitos` (3), `POST /api/cursos` (405 + `Allow: GET`) y `/api/inexistente` (404). Verificar que todas coinciden con docs/04 y mostrar las salidas.
- [x] 7.4 Anotar HU13 y HU14 con su evidencia en `docs/PROGRESO.md`, y hacer commit y push.

## 8. Pantalla de la malla (tarea 1.8, HU01, HU02)

- [x] 8.1 Hacer el inventario de `stitch/` (pantallas, recursos externos) y mostrar al usuario el mapeo de `front/AGENTS.md` (`malla_curricular` para `index.html`, panel de `malla_detalle_abierto`, estados de `malla_estados_de_la_p_gina`); continuar solo cuando lo confirme.
- [x] 8.2 Escribir primero las pruebas de `infraestructura/api-cliente.js` y `infraestructura/catalogo-api.js` con `fetch` falso (éxito, error JSON de la API, error de red) y de la función pura de `ui/malla.js` que agrupa cursos en 10 semestres; verificar que fallan.
- [x] 8.3 Copiar y adaptar el HTML a `front/public/index.html` según `front/AGENTS.md` (sin `COURSES`/`PREREQS`/`COLS`, Tailwind por CDN con `public/js/tailwind-config.js`, enlaces reales, `min-h-screen`), e implementar `main.js`, `api-cliente.js`, `catalogo-api.js`, `ui/malla.js` (10 columnas, color con texto por tipo, electivos con borde punteado, plegables en móvil, carga y error con "Reintentar") y `ui/detalle.js` (panel con HT/HP/HL, prerrequisitos, mínimo de créditos, `desbloquea`; cierre con Esc o Cerrar y foco de vuelta). Verificar que `npm test` pasa y que `grep` no encuentra datos de cursos en `front/public/`.
- [x] 8.4 Desplegar el front (procedimiento F) y pedir al usuario que abra la URL y confirme: 10 columnas, detalle de IS-281 (3 créditos, HT 2, HP 0, HL 2, IS-182, desbloquea IS-282, IS-286, IS-381), IS-487 con "Mínimo 85 créditos aprobados", Esc devuelve el foco, y la vista en móvil.
- [x] 8.5 Anotar HU01 y HU02 en `docs/PROGRESO.md`, y hacer commit y push.

## 9. Verificación cruzada (tarea 1.9, HU16) y demo

- [x] 9.1 Con el MCP, ejecutar las consultas de docs/03 sección 7 y compararlas con `GET /api/cursos` y con la pantalla (IS-582 ← IS-581 en las tres fuentes). Verificar que coinciden y anotar en `docs/PROGRESO.md` la herramienta MCP y el resultado, sin tokens.
- [x] 9.2 Recorrer la Definición de terminado de `AGENTS.md` para las 6 historias (incluido que el back no responde desde URL pública y que no hay secretos en el repo) y verificar cada punto con su evidencia.
- [x] 9.3 Ejecutar la demo del sprint (`/api/cursos` con 62 cursos, 10 columnas, conteo por tipo del MCP igual a la tabla esperada), marcar las 6 historias como `hecha` en `docs/PROGRESO.md`, y hacer commit y push final del sprint.

## Workflow follow-up

- Archivar el cambio cuando el usuario apruebe la demo del Sprint 1.
