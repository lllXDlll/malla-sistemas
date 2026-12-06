# AGENTS.md: back (malla-api-e07)

Estas reglas se suman a las del `AGENTS.md` de la raíz. Detalle completo en `docs/01-ARQUITECTURA.md` y `docs/04-API.md`.

## Qué es este Worker

API JSON del sistema. Monolito modular. Único Worker con el binding `DB` (D1). No tiene URL pública: solo lo llama el front por Service Binding.

Se despliega por MCP con el procedimiento B de `docs/01-ARQUITECTURA.md` sección 6. No hay `wrangler.jsonc` ni `.dev.vars`.

## Módulos y tablas

| Módulo | Tablas propias | Expone en `index.js` |
| --- | --- | --- |
| `catalogo` | `cursos`, `prerrequisitos`, `requisitos_grado` | `rutas`, `existeCurso(codigo)`, `existenCursos(codigos)` (una sola consulta) |
| `cuentas` | `usuarios`, `sesiones` | `rutas`, `usuarioDeSesion(request)` |
| `progreso` | `progreso` | `rutas` |
| `shared` | ninguna | router, respuestas, cookies, errores |

## Capas dentro de cada módulo

| Capa | Puede importar | NUNCA importa |
| --- | --- | --- |
| `domain/` | su propio `domain/`, `src/shared/errores-dominio.js` | `env`, `fetch`, `crypto`, `Request`, `Response`, D1 |
| `application/` | su `domain/`; recibe repositorios y otros módulos por parámetro | `env`, D1, carpetas internas de otros módulos |
| `infrastructure/` | su `domain/`, `env.DB`, `crypto.subtle`, `fetch` (Turnstile) | `http/` |
| `http/` | su `application/`, `src/shared/http/` | D1 directo |

- Solo `src/index.js` crea los módulos y los conecta.
- Un módulo usa a otro solo por su `index.js`.
- Un módulo lee y escribe solo sus propias tablas.

## Patrón obligatorio para un caso de uso

- Un archivo por caso de uso en `application/`, nombrado verbo-sustantivo (por ejemplo `guardar-estado.js`).
- Cada archivo exporta una función fábrica que recibe sus dependencias (repositorios, otros módulos) y devuelve la función del caso de uso.
- El caso de uso valida con el `domain`, consulta otros módulos por su API pública y persiste mediante el repositorio recibido.
- Los casos de uso lanzan errores de `src/shared/errores-dominio.js`. Nunca construyen respuestas HTTP.
- `http/rutas.js` traduce la petición a parámetros, llama al caso de uso y convierte el resultado o el error en JSON con las utilidades de `src/shared/http/`.

## Seguridad

- Contraseña: PBKDF2-SHA256 con `crypto.subtle`, sal aleatoria de 16 bytes por usuario. Las iteraciones se leen de una constante en `infrastructure/hasher-pbkdf2.js`. Mide el tiempo de CPU (ver `docs/07-PENDIENTES.md`).
- Comparación de hashes en tiempo constante.
- Token de sesión: 32 bytes aleatorios en base64url. En D1 solo se guarda su SHA-256.
- Cookie: `sesion=<token>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`.
- El usuario siempre sale de la sesión, nunca del cuerpo de la petición.
- Mensaje de login fallido siempre igual: `"Correo o contraseña incorrectos"`.
- Toda consulta SQL usa parámetros enlazados. NUNCA concatenes valores dentro del texto SQL.

## Pruebas

- `node --test "test/**/*.test.js"` desde `back/`. En Node 22 o superior, pasar solo la carpeta `test/` falla. Los archivos de prueba terminan en `.test.js`.
- Prueba `domain/` y `application/` con repositorios falsos en memoria. No hace falta D1 para eso.
