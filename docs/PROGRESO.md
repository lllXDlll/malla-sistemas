# Progreso

El agente actualiza este archivo al terminar cada tarea o historia. El usuario lo revisa al final de cada sprint.

Estados: `pendiente` · `en curso` · `bloqueada` (indica el pendiente P## o la causa) · `hecha`.

## Sprint actual: 1

## Historias

| ID | Historia | Sprint | Estado | Fecha | Evidencia |
| --- | --- | --- | --- | --- | --- |
| HU15 | Cargar el plan en D1 local y remoto | 1 | hecha | 2026-12-06 | Procedimiento M dos veces: 62/33/3, 2.ª ejecución 0 escrituras; FK rechaza XX-999 |
| HU13 | Consultar el catálogo por API | 1 | hecha | 2026-12-06 | curl: /api/cursos 62 cursos ordenados, booleanos; IS-281 desbloquea IS-282, IS-286, IS-381; /api/requisitos 3 filas; una consulta SQL (prueba con repositorio falso y D1 falso) |
| HU14 | Recibir errores claros de la API | 1 | hecha | 2026-12-06 | curl: XX-999 404 no_encontrado; POST /api/cursos 405 Allow: GET; /api/inexistente 404 JSON; 500 genérico con prueba automática |
| HU01 | Ver la malla por semestre | 1 | pendiente | | |
| HU02 | Ver el detalle de un curso | 1 | pendiente | | |
| HU16 | Verificar el plan por MCP | 1 | pendiente | | |
| HU05 | Registrar cursos aprobados y desaprobados | 2 | pendiente | | |
| HU09 | Ver cursos habilitados y el motivo de cada bloqueo | 2 | pendiente | | |
| HU03 | Resaltar la cadena de prerrequisitos | 2 | pendiente | | |
| HU06 | Aviso al desmarcar un curso con dependientes | 2 | pendiente | | |
| HU17 | Crear una cuenta | 3 | pendiente | | |
| HU18 | Iniciar y cerrar sesión | 3 | pendiente | | |
| HU19 | Guardar mi avance individual en la nube | 3 | pendiente | | |
| HU21 | Ver en verde lo que se libera al aprobar | 4 | pendiente | | |
| HU22 | Ver en rojo lo que se bloquea al desaprobar | 4 | pendiente | | |
| HU07 | Ver el avance hacia el grado | 4 | pendiente | | |
| HU10 | Armar la carga del semestre con límite de créditos | 5 | pendiente | | |
| HU11 | Controlar los electivos | 5 | pendiente | | |
| HU12 | Avisar sobre cursos no exonerables | 5 | pendiente | | |
| HU20 | Pasar mi avance de invitado a mi cuenta | 5 | pendiente | | |
| HU08 | Exportar e importar el avance | 5 | pendiente | | |
| HU04 | Buscar y filtrar cursos | 5 | pendiente | | |

## Datos del entorno

| Dato | Valor |
| --- | --- |
| Sufijo del equipo | e07 |
| Cuenta de Cloudflare (sin correo completo) | Única cuenta de la sesión MCP (ID 82ea…49bd) |
| UUID de D1 `malla-sistemas-e07` | d80ed767-1be9-4511-9f2c-ff34dd424cfe |
| URL pública del front | https://malla-front-e07.jorsh-salvatierra-27.workers.dev |
| Versión de Node | v24.18.0 |
| `compatibility_date` usada | 2026-12-06 (back y front) |
| Iteraciones PBKDF2 y tiempo medido | |
| Clave de sitio de Turnstile (pública) | |

## Bitácora

Una entrada por tarea, la más reciente arriba. Nunca pegues tokens, contraseñas, hashes ni correos completos.

Formato de cada entrada:

- **Fecha · tarea · historia:** por ejemplo, 2026-12-08 · Tarea 1.4 · HU15
- **Archivos:** lista de archivos creados o modificados
- **Comando:** lo que se ejecutó
- **Resultado:** resumen de la salida real (por ejemplo, cursos = 68, prerrequisitos = 9, segunda ejecución sin errores)
- **¿Coincide con lo esperado?:** sí o no
- **Notas:** decisiones tomadas, pendientes aplicados (P##) o problemas encontrados

### 2026-12-06 · Tarea 1.7 · HU13, HU14

- **Archivos:** front/public/index.html (provisional)
- **Comando:** MCP `cloudflare` `execute`: procedimiento B (PUT workers/scripts/malla-api-e07 con 13 módulos, POST subdomain enabled:false) y procedimiento F (assets-upload-session, workers/assets/upload, PUT workers/scripts/malla-front-e07, POST subdomain enabled:true); `curl -i` contra la URL del front
- **Resultado:** SHA-256 de los 13 módulos subidos igual al local. Back: subdominio enabled:false, previews_enabled:false, binding DB al UUID de D1, sin secretos. Front: manifiesto con hash SHA-256 truncado a 32 hex aceptado, bindings API y ASSETS, subdominio activo. curl -I / → 200 text/html. /api/cursos → 200, 62 cursos, orden semestre+código, 33 prerrequisitos en total, IS-281 [IS-182], LE-181 [], IS-882 electivo true y mínimo 126, IS-582 noExonerable true y mínimo 63. /api/cursos/IS-281 → 200 desbloquea IS-282, IS-286, IS-381. /api/cursos/XX-999 → 404 no_encontrado. /api/requisitos → 200 con 3 filas. POST /api/cursos → 405 Allow: GET. /api/inexistente → 404 JSON. La URL workers.dev del back responde el 404 de texto de Cloudflare (no llega al Worker).
- **¿Coincide con lo esperado?:** sí
- **Notas:** se confirma que el hash de 32 hex del manifiesto funciona (riesgo anotado en el diseño).

### 2026-12-06 · Tarea 1.4 · HU15

- **Archivos:** back/migrations/0001_catalogo.sql y back/seed/plan_2018.sql (reescritos desde docs/03); back/migrations/0002_cuentas.sql y 0003_progreso.sql retirados hasta el Sprint 3; docs/05-HISTORIAS.md (verificación de HU15: 62)
- **Comando:** MCP `cloudflare` `execute` (procedimiento M: d1_migrations, 0001, seed) dos veces; `d1_studio` con las consultas de docs/03 sección 7; inserción de prueba (XX-999, IS-181) en prerrequisitos
- **Resultado:** SHA-256 de lo subido igual al de los archivos locales. 1.ª ejecución: 0001 aplicada, 98 filas insertadas. Conteos: cursos 62, prerrequisitos 33, requisitos_grado 3; por tipo especialidad/0 26-96, especialidad/1 6-18, especifico/0 20-71, general/0 10-35; IS-582←IS-581, IS-482←IS-481; no electivos 202 créditos. 2.ª ejecución: sin migraciones pendientes, 0 escrituras, d1_migrations con 1 fila. La inserción con XX-999 falla con error 7500 FOREIGN KEY y prerrequisitos sigue en 33.
- **¿Coincide con lo esperado?:** sí
- **Notas:** el seed se genera desde docs/03 con un script que comprueba los conteos antes de escribir.

### 2026-12-06 · Tareas 1.1 y 1.2 · HU16, HU15

- **Archivos:** docs/PROGRESO.md
- **Comando:** MCP `cloudflare`: `whoami`, `execute` (GET /accounts, GET /accounts/{id}/d1/database), `execute` (POST /accounts/{id}/d1/database con nombre malla-sistemas-e07)
- **Resultado:** 1 cuenta, 0 bases D1 antes; base creada el 2026-12-06T22:23Z con UUID d80ed767-1be9-4511-9f2c-ff34dd424cfe
- **¿Coincide con lo esperado?:** sí (pendiente: el usuario compara el UUID con el panel)
- **Notas:** repositorio público https://github.com/lllXDlll/malla-sistemas creado antes del sprint.
