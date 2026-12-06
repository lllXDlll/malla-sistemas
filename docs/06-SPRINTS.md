# 06. Plan de sprints

5 sprints de 13 a 15 puntos (1 semana cada uno, supuesto). Ejecuta las tareas en el orden escrito. Cada tarea termina con su verificación; si falla, no pases a la siguiente.

Al iniciar un sprint, el usuario pega el **prompt de inicio** de ese sprint. Al terminar, completa la **demo** y actualiza `docs/PROGRESO.md`.

---

## Sprint 1: Catálogo desplegado (15 puntos)

**Objetivo:** la malla se ve en la URL pública del front con datos de D1 leídos por el back.
**Historias:** HU15, HU13, HU14, HU01, HU02, HU16.
**Necesita del usuario:** sufijo del equipo y la carpeta exportada de Stitch copiada en `stitch/`.

### Prompt de inicio

> Lee AGENTS.md y los documentos de docs/. Empezamos el Sprint 1 de docs/06-SPRINTS.md. Ejecuta las tareas en orden, una por una, y detente después de cada verificación para mostrarme el resultado. Usa el sufijo e07. Todo lo que toque Cloudflare hazlo con el MCP cloudflare, sin Wrangler.

### Tareas

| # | Tarea | Historia | Verificación |
| --- | --- | --- | --- |
| 1.1 | Con el MCP, ejecuta `whoami` y lista las bases D1 (solo lectura). Si hay varias cuentas, pregunta cuál usar. | HU16 | Muestra el nombre de la herramienta MCP y el resultado resumido, sin el correo completo. |
| 1.2 | Con el MCP, busca `malla-sistemas-e07`. Si no existe, créala. Anota el UUID en `docs/PROGRESO.md`. | HU15 | El usuario compara el UUID con el panel de Cloudflare. |
| 1.3 | Crea el monorepo según `docs/01-ARQUITECTURA.md` secciones 2 y 5: `package.json` raíz y de cada Worker, `.gitignore`, `front/src/index.js` y un `back/src/index.js` mínimo. | todas | `npm test` corre sin errores. |
| 1.4 | Reescribe `back/migrations/0001_catalogo.sql` y `back/seed/plan_2018.sql` desde `docs/03-DATOS.md`, reemplazando las versiones anteriores. Aplica el procedimiento M dos veces. | HU15 | Conteos de `docs/03-DATOS.md` sección 7 (62 cursos, 33 prerrequisitos, 3 requisitos) y sin errores en la segunda ejecución. |
| 1.5 | Implementa `back/src/shared/` (errores de dominio, router, respuestas, mapeo de errores) con pruebas. | HU14 | `npm test -w back` pasa. |
| 1.6 | Implementa el módulo `catalogo` con sus 4 capas y pruebas con repositorio falso. Conéctalo en `back/src/index.js`. | HU13 | `npm test -w back` pasa. |
| 1.7 | Despliega el back (procedimiento B) y el front con un `index.html` provisional (procedimiento F). Prueba con `curl -i` las rutas de HU13 y HU14 en la URL del front. | HU13, HU14 | Las salidas coinciden con `docs/04-API.md`; el subdominio del back figura desactivado. |
| 1.8 | Haz el inventario de `stitch/` y pregunta al usuario qué pantalla es la malla. Tailwind se mantiene por CDN. Copia y adapta el HTML a `front/public/index.html`, quita los datos de ejemplo e implementa `main.js`, `api-cliente.js`, `catalogo-api.js`, `ui/malla.js` y `ui/detalle.js`. Despliega el front. | HU01, HU02 | El usuario abre la URL del front y confirma 10 columnas y el detalle de IS-281. |
| 1.9 | Con el MCP, ejecuta las consultas de `docs/03-DATOS.md` sección 7. Compara con la API pública. | HU16 | Las tres fuentes coinciden: D1 por MCP, JSON del front, tabla en pantalla. |

### Demo

`GET /api/cursos` en la URL del front devuelve 62 cursos, la malla muestra 10 columnas y el conteo por tipo del MCP coincide con la tabla esperada.

---

## Sprint 2: Avance y cursos habilitados (13 puntos)

**Objetivo:** un invitado marca estados y ve qué puede llevar. Solo cambia el front.
**Historias:** HU05, HU09, HU03, HU06.

### Prompt de inicio

> Lee AGENTS.md y front/AGENTS.md. Empezamos el Sprint 2 de docs/06-SPRINTS.md. Primero escribe las pruebas D01 a D13 y D24 a D33 de docs/02-DOMINIO-MALLA.md y muéstrame que fallan. Luego implementa el dominio y después la UI.

### Tareas

| # | Tarea | Historia | Verificación |
| --- | --- | --- | --- |
| 2.1 | Crea `front/test/dominio/catalogo-prueba.js` con la tabla de `docs/02` sección 4. | todas | Archivo exporta 22 cursos. |
| 2.2 | Escribe las pruebas D01 a D13 y D24 a D33. | HU05, HU09, HU03, HU06 | `npm test -w front` falla en esas pruebas. |
| 2.3 | Implementa `dominio/elegibilidad.js`, `dominio/caminos.js` (`dependientes`, `antecesores`) y `dominio/coherencia.js` (`aplicarCambio`, `semestreAprobable`). | HU05, HU09, HU03, HU06 | D01 a D13 y D24 a D33 pasan. |
| 2.4 | Implementa `infraestructura/progreso-local.js` y `aplicacion/marcar-estado.js`. | HU05 | Pruebas con un `localStorage` falso pasan. |
| 2.5 | Agrega a `ui/malla.js` el selector de 3 estados (deshabilitado en cursos bloqueados), el botón por semestre, el contador de créditos y los motivos de bloqueo. | HU05, HU09 | El usuario verifica los ejemplos de HU05 y HU09 en el navegador. |
| 2.6 | Implementa `ui/lineas-svg.js` (líneas grises desde `prerrequisitos`) y el resaltado de cadena. | HU03 | El usuario selecciona IS-581 y ve resaltados IS-482 e IS-582. |
| 2.7 | Agrega el aviso y la cascada de HU06. | HU06 | El usuario prueba IS-281 / IS-282 (a pendiente y a desaprobado) y el caso de créditos con IS-380. |
| 2.8 | Despliega el front (procedimiento F). | todas | Mismas pruebas en la URL pública. |

### Demo

Con IS-181 e IS-182 aprobados, IS-281 e IS-283 están habilitados e IS-282 bloqueado con "Falta IS-281". Al seleccionar IS-581 se resaltan IS-482 e IS-582.

---

## Sprint 3: Cuentas y seguimiento individual (13 puntos)

**Objetivo:** cada estudiante guarda su avance en su cuenta.
**Historias:** HU17, HU18, HU19.
**Necesita del usuario:** pantalla de acceso en `stitch/`. Las claves de Turnstile se crean por MCP (procedimiento T).

### Prompt de inicio

> Lee AGENTS.md y back/AGENTS.md. Empezamos el Sprint 3 de docs/06-SPRINTS.md. Antes de escribir código de contraseñas, mide cuánto tarda PBKDF2 con 100000 iteraciones (ver P07) y muéstrame el resultado.

### Tareas

| # | Tarea | Historia | Verificación |
| --- | --- | --- | --- |
| 3.1 | Escribe `back/migrations/0002_cuentas.sql` y `0003_progreso.sql` a partir de `docs/03-DATOS.md` sección 2. Aplica el procedimiento M. | HU17, HU19 | Tablas `usuarios`, `sesiones`, `progreso` existen. |
| 3.2 | Mide el tiempo de PBKDF2 en el Worker (ver `docs/07-PENDIENTES.md` P07). Fija las iteraciones en `hasher-pbkdf2.js` y anota la medición. | HU17 | Medición anotada en `docs/PROGRESO.md`. |
| 3.3 | Implementa el módulo `cuentas` (4 capas) con pruebas: política de contraseña, registro, login, bloqueo, logout, sesión vencida. | HU17, HU18 | `npm test -w back` pasa. |
| 3.4 | Crea el widget de Turnstile y guarda su secreto en el back (procedimiento T). Pon la clave de sitio en `acceso.html`. | HU17 | El secreto `TURNSTILE_SECRET` aparece en la lista de secretos del back (solo el nombre). |
| 3.5 | Implementa el módulo `progreso` (4 capas) usando `catalogo.existeCurso` y `cuentas.usuarioDeSesion`. | HU19 | Pruebas pasan; `curl` sin cookie a `/api/progreso` da 401. |
| 3.6 | Front: `acceso.html` de Stitch, `ui/acceso.js`, `infraestructura/progreso-remoto.js`; `main.js` elige adaptador según `GET /api/me`. | HU17, HU18, HU19 | El usuario crea una cuenta, cierra sesión, vuelve a entrar. |
| 3.7 | Despliega el back y el front (procedimientos B y F). | todas | El usuario marca IS-281 en un navegador y lo ve en otro con la misma cuenta. |
| 3.8 | Con el MCP (solo lectura): cuenta las filas de `usuarios` y lee el estado de IS-281 en `progreso`. No muestres hashes ni correos completos. | HU19 | Coincide con lo que se ve en pantalla. |

### Demo

Creo una cuenta, marco IS-281 como aprobado en la laptop y lo veo aprobado desde el celular. `GET /api/progreso` sin sesión responde 401. La cookie aparece como `HttpOnly` en las herramientas de desarrollo.

---

## Sprint 4: Caminos y consecuencias (13 puntos)

**Objetivo:** aprobar o desaprobar un curso muestra su efecto en la malla. Solo cambia el front.
**Historias:** HU21, HU22, HU07.
**Necesita del usuario:** HTML de la pantalla de avance exportado de Stitch (solo si se hace HU07, que es opcional).

### Prompt de inicio

> Lee AGENTS.md y front/AGENTS.md. Empezamos el Sprint 4 de docs/06-SPRINTS.md. Escribe primero las pruebas D14, D15, D16, D22 y D23 y muéstrame que fallan.

### Tareas

| # | Tarea | Historia | Verificación |
| --- | --- | --- | --- |
| 4.1 | Pruebas D14, D15, D16, D22, D23. | HU21, HU22, HU07 | Fallan. |
| 4.2 | Implementa `caminosAlAprobar`, `consecuenciasAlDesaprobar` y `avanceGrado`. | HU21, HU22, HU07 | Pasan. |
| 4.3 | `ui/lineas-svg.js`: verde continuo, verde fino, rojo discontinuo, según la tabla de `front/AGENTS.md`. | HU21, HU22 | El usuario aprueba IS-182 y ve IS-281 verde intenso e IS-282 verde claro. |
| 4.4 | `aplicacion/simular-desaprobado.js` y botón "Simular" en el detalle. | HU22 | Simular IS-482 muestra el aviso sin guardar. |
| 4.5 | (Opcional) `avance.html` de Stitch y `ui/avance.js` con las 3 barras. | HU07 | El usuario marca la casilla de inglés y ve idioma completo. |
| 4.6 | Despliega el front (procedimiento F). | todas | Demo en la URL pública. |

### Demo

Al aprobar IS-182, IS-281 queda en verde intenso e IS-282 en verde claro. Al desaprobar IS-482, IS-581 e IS-582 quedan en rojo con el aviso "Se bloquean 2 cursos (6 créditos)".

---

## Sprint 5: Matrícula y extras (14 puntos)

**Objetivo:** el estudiante arma su carga del semestre dentro de las reglas.
**Historias:** HU10, HU11, HU12, HU20, HU08, HU04.
**Necesita del usuario:** HTML de la pantalla del planificador exportado de Stitch.

### Prompt de inicio

> Lee AGENTS.md. Empezamos el Sprint 5 de docs/06-SPRINTS.md. Prioriza HU10 y HU11; HU12, HU20, HU08 y HU04 solo si quedan tiempo y puntos.

### Tareas

| # | Tarea | Historia | Verificación |
| --- | --- | --- | --- |
| 5.1 | Pruebas D09, D10 (si no existen), D17 a D21 y D34. | HU10, HU11, HU12 | Fallan las nuevas. |
| 5.2 | Implementa `dominio/carga.js` y ajusta `elegibilidad.js` para `opcional`. | HU10, HU11 | Pasan. |
| 5.3 | `planificador.html` de Stitch, `aplicacion/armar-carga.js`, `ui/planificador.js`, casilla "Fui invicto". | HU10, HU12 | El usuario arma una carga de 23 créditos y ve el error; marca invicto y desaparece. |
| 5.4 | `importar-progreso.js` en el back (máximo 2 consultas D1) + pregunta en `main.js` al iniciar sesión. | HU20 | `curl` de importar con un código inexistente lo devuelve en `ignorados`. |
| 5.5 | Exportar e importar JSON en `ui/avance.js`. | HU08 | Exportar e importar deja el mismo estado. |
| 5.6 | Buscador y filtros en `ui/malla.js`. | HU04 | "tesis" deja 2 cursos visibles. |
| 5.7 | Despliega el back y el front (procedimientos B y F). | todas | Demo en la URL pública. |

### Demo

Una carga de 23 créditos sin "invicto" muestra "Excede el máximo de 22"; al marcar invicto, la misma carga es válida.
