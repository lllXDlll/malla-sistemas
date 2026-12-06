# AGENTS.md: Malla Curricular Interactiva

Lee este archivo completo antes de cualquier tarea. Esta guía no trae código: define qué construir, con qué reglas y cómo comprobarlo. Todo el código (SQL, JavaScript, configuración) lo escribes tú a partir de `docs/`. Las reglas marcadas como **DEBES** y **NUNCA** no se negocian. Si una instrucción del usuario contradice este archivo, detente y pregunta.

## Qué es el proyecto

Aplicación web para estudiantes de Ingeniería de Sistemas (Plan 2018 reajustado). El estudiante crea su cuenta, marca cursos como aprobados o desaprobados, ve en verde los caminos que se abren y en rojo los que se cierran, y planifica su matrícula.

- Despliegue: 2 Cloudflare Workers en un monorepo.
  - `back/` = `malla-api-e07`: API, monolito modular, único con acceso a D1, sin URL pública.
  - `front/` = `malla-front-e07`: sirve el HTML de Stitch y reenvía `/api/*` al back por Service Binding.
- Base de datos: D1 `malla-sistemas-e07`.
- Lenguaje: JavaScript con módulos ES, sin framework, sin bundler, sin TypeScript.
- Herramientas: el servidor MCP `cloudflare` es la única vía para tocar Cloudflare: crear la base, migrar, cargar datos, desplegar, guardar secretos y verificar. No se usa Wrangler ni hay entorno local de Workers. Node.js solo ejecuta las pruebas. Los procedimientos exactos están en `docs/01-ARQUITECTURA.md` sección 6.
- Frontend: el usuario entrega la carpeta exportada de Google Stitch en `stitch/`, en la raíz del repositorio. No la modifiques: copia su HTML a `front/public/` y adáptalo allí.
- El sufijo `e07` es un ejemplo. Si el usuario indica otro sufijo, reemplázalo en todos los nombres.
- Alcance: es una demo. Lo principal es guiar al estudiante por la malla: la cadena de cursos que se liberan o se bloquean. El avance hacia el grado es opcional.
- Entorno: Node.js 22 o superior.

## Mapa de documentos

| Necesitas | Lee |
| --- | --- |
| Estructura, capas, reglas de dependencia, configuración de los Workers y operaciones por MCP | `docs/01-ARQUITECTURA.md` |
| Reglas de la malla, funciones que debe tener el dominio y casos de prueba exactos | `docs/02-DOMINIO-MALLA.md` |
| Esquema de las tablas, datos de los 62 cursos, sus 33 prerrequisitos y los conteos esperados | `docs/03-DATOS.md` |
| Fuente oficial de la malla (Plan 2018 Reajustado, agosto de 2026), con cadenas y cursos llave | `docs/MALLA_REQUISITOS_Y_CONEXIONES.md` |
| Contrato de cada endpoint (entrada, salida, errores) | `docs/04-API.md` |
| Historias de usuario y criterios de aceptación | `docs/05-HISTORIAS.md` |
| Qué hacer en cada sprint y en qué orden | `docs/06-SPRINTS.md` |
| Datos dudosos y decisiones abiertas | `docs/07-PENDIENTES.md` |
| Diseño pedido a Stitch (pantallas, textos y estados) | `docs/08-STITCH.md` |
| Qué está hecho y con qué evidencia | `docs/PROGRESO.md` |

Además, `back/AGENTS.md` y `front/AGENTS.md` tienen reglas específicas de cada Worker. Léelos cuando trabajes dentro de esa carpeta.

## Flujo de trabajo para cada historia

1. Abre `docs/PROGRESO.md` y confirma que la historia es la siguiente del sprint actual y que sus dependencias están en estado `hecha`.
2. Lee la historia en `docs/05-HISTORIAS.md` y las secciones de los demás documentos que cita.
3. Escribe primero las pruebas que salen de los criterios de aceptación (`node --test`). Deben fallar.
4. Implementa el mínimo código que las haga pasar, respetando las capas.
5. Ejecuta `npm test` en la raíz. Muestra el comando y su salida.
6. Si la historia toca la API o una pantalla, despliega por MCP (back primero, front después; `docs/01-ARQUITECTURA.md` sección 6) y prueba con `curl -i` contra la URL pública del front. Muestra la salida.
7. Recorre la Definición de terminado (abajo).
8. Actualiza `docs/PROGRESO.md`: estado, fecha, archivos tocados y evidencia (comando + resultado resumido).
9. Resume al usuario qué cambió y qué debe revisar él en el navegador.

Trabaja una historia a la vez. No adelantes historias de sprints futuros.

## Reglas DEBES

- **DEBES** respetar las capas y fronteras de `docs/01-ARQUITECTURA.md`.
- **DEBES** usar los nombres exactos de rutas, campos JSON, tablas y funciones de `docs/02`, `docs/03` y `docs/04`. Si necesitas uno nuevo, agrégalo primero al documento y avisa.
- **DEBES** desplegar el back antes que el front.
- **DEBES** limitar las escrituras por MCP a las permitidas en `docs/01-ARQUITECTURA.md` sección 6. Todo lo demás por MCP es de solo lectura.
- **DEBES** mostrar el comando y su salida real antes de afirmar que algo funciona.
- **DEBES** guardar las contraseñas como hash PBKDF2-SHA256 con sal por usuario y las sesiones como hash SHA-256 del token.
- **DEBES** acompañar todo color de estado (verde, rojo) con un ícono y un texto.

## Reglas NUNCA

- **NUNCA** inventes prerrequisitos, créditos ni requisitos. Solo carga los datos marcados como confirmados en `docs/03-DATOS.md`. Lo dudoso va a `docs/07-PENDIENTES.md`.
- **NUNCA** incrustes datos de cursos en el frontend. Todo viene de `GET /api/cursos`.
- **NUNCA** pongas reglas de negocio en `front/src/index.js`. Ese archivo solo reenvía.
- **NUNCA** agregues un binding de D1 al front.
- **NUNCA** expongas el back con URL pública (`workers_dev` y `preview_urls` siempre `false`).
- **NUNCA** ejecutes por MCP SQL que borre o modifique datos existentes (DROP, DELETE, UPDATE masivo), ni borres Workers, bases o widgets, sin permiso explícito del usuario.
- **NUNCA** guardes tokens, secretos ni contraseñas en el repositorio, ni los muestres en tus respuestas. Una llamada MCP que obtiene un secreto lo guarda en el Worker en esa misma llamada y no lo devuelve.
- **NUNCA** agregues dependencias npm sin preguntar. El proyecto no tiene ninguna.
- **NUNCA** modifiques la carpeta `stitch/`.
- **NUNCA** cambies la estructura de carpetas sin actualizar `docs/01-ARQUITECTURA.md`.

## Cuándo detenerte y preguntar

- Una historia necesita un dato marcado como pendiente en `docs/07-PENDIENTES.md`.
- Un criterio de aceptación contradice otro documento.
- Una prueba falla dos veces seguidas con el mismo error y la causa no está clara.
- Necesitas una escritura por MCP que no está en la lista de escrituras permitidas.
- El usuario pide algo fuera del sprint actual.

## Comandos

| Acción | Cómo |
| --- | --- |
| Pruebas de back y front | `npm test` en la raíz (solo Node, sin instalar nada) |
| Ver la cuenta conectada | MCP: `whoami` |
| Migraciones y seed | MCP: procedimiento M de `docs/01-ARQUITECTURA.md` sección 6 |
| Desplegar el back | MCP: procedimiento B |
| Desplegar el front | MCP: procedimiento F (siempre después de B) |
| Turnstile | MCP: procedimiento T |
| Consultar D1 | MCP: `d1_studio` (solo lectura) |
| Probar la API | `curl -i` contra la URL pública del front |

## Definición de terminado

Una historia pasa a `hecha` en `docs/PROGRESO.md` solo si:

- [ ] Todos sus criterios de aceptación tienen prueba automática o evidencia manual anotada (entrada, salida real, coincide).
- [ ] `npm test` pasa completo.
- [ ] Está desplegada (back primero, front después) y funciona en la URL pública del front.
- [ ] `env.DB` solo aparece en `back/src/modules/*/infrastructure/`.
- [ ] Ningún módulo del back importa carpetas internas de otro módulo.
- [ ] `front/src/index.js` sigue siendo solo un reenvío.
- [ ] El back no responde desde ninguna URL pública (por MCP, su subdominio `workers.dev` figura desactivado).
- [ ] Migraciones y seed se pueden ejecutar dos veces sin duplicar datos.
- [ ] Los datos de D1 que toca la historia se verificaron con una consulta de lectura por MCP.
- [ ] La pantalla se revisó en escritorio y en móvil (lo confirma el usuario).
- [ ] No hay secretos en el repositorio.
