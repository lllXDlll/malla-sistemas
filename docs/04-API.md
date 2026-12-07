# 04. Contrato de la API

El front llama siempre a rutas relativas `/api/...`. El back nunca se llama directamente.
Todas las respuestas son JSON en UTF-8, salvo las 204 (sin cuerpo). Los nombres de campos son exactos: no los cambies.

## Formato de error (todas las rutas)

El cuerpo tiene un objeto `error` con dos campos: `codigo` (texto fijo de la tabla) y `mensaje` (texto en español para mostrar al usuario).

| HTTP | `error.codigo` |
| --- | --- |
| 400 | `validacion` |
| 401 | `no_autenticado` |
| 404 | `no_encontrado` |
| 405 | `metodo_no_permitido` (además, cabecera `Allow`) |
| 409 | `conflicto` |
| 429 | `bloqueado` |
| 500 | `error_interno`, mensaje "Ocurrió un error. Intenta de nuevo." |

## Resumen de rutas

| Método y ruta | Sesión | Módulo | Éxito | Errores posibles |
| --- | --- | --- | --- | --- |
| `GET /api/cursos` | No | catalogo | 200 | 405, 500 |
| `GET /api/cursos/:codigo` | No | catalogo | 200 | 404, 405, 500 |
| `GET /api/requisitos` | No | catalogo | 200 | 405, 500 |
| `POST /api/registro` | No | cuentas | 201 + cookie | 400, 409, 500 |
| `POST /api/login` | No | cuentas | 200 + cookie | 400, 401, 429, 500 |
| `POST /api/logout` | Sí | cuentas | 204 + cookie vencida | 401 |
| `GET /api/me` | Sí | cuentas | 200 | 401 |
| `GET /api/progreso` | Sí | progreso | 200 | 401 |
| `PUT /api/progreso/:codigo` | Sí | progreso | 200 | 400, 401, 404 |
| `DELETE /api/progreso/:codigo` | Sí | progreso | 204 | 401 |
| `POST /api/progreso/importar` | Sí | progreso | 200 | 400, 401 |
| Cualquier otra ruta `/api/*` | No | shared | | 404 |

Un método no listado en una ruta existente responde 405 con la cabecera `Allow` correcta. Ejemplo: `POST /api/cursos` responde 405 con `Allow: GET`.

## Catálogo

### `GET /api/cursos`

Respuesta 200: objeto con la clave `cursos`, una lista de cursos ordenada por `semestre` y luego por `codigo`. Cada curso tiene los campos de `docs/02-DOMINIO-MALLA.md` sección 1 (incluida la lista `prerrequisitos`).

Restricción: se obtiene con una sola consulta a D1 que agrupa los prerrequisitos de cada curso. El plan gratuito permite 50 consultas D1 por invocación, así que una consulta por curso no es aceptable.

Ejemplos de valores esperados:

| Curso | `prerrequisitos` | `electivo` | `noExonerable` | `creditosMinimos` |
| --- | --- | --- | --- | --- |
| IS-281 | IS-182 | false | false | 0 |
| LE-181 | lista vacía | false | false | 0 |
| IS-882 | lista vacía | true | false | 126 |
| IS-582 | IS-581 | false | true | 63 |

### `GET /api/cursos/:codigo`

Respuesta 200: objeto con dos claves.

| Clave | Contenido |
| --- | --- |
| `curso` | El curso con los mismos campos que en la lista |
| `desbloquea` | Códigos de los cursos que tienen a este como prerrequisito directo, ordenados |

Ejemplo: IS-281 desbloquea IS-282, IS-286 e IS-381. Código inexistente: 404.

### `GET /api/requisitos`

Respuesta 200: objeto con la clave `requisitos`, una lista de 3 filas con `categoria`, `cantidad` y `creditos` (valores en `docs/03-DATOS.md` sección 4).

## Cuentas

### `POST /api/registro`

Cuerpo de la petición:

| Campo | Regla | Error si no cumple |
| --- | --- | --- |
| `nombre` | 1 a 100 caracteres | 400 |
| `email` | Formato de correo válido | 400 |
| `password` | Al menos 8 caracteres | 400 |
| `turnstileToken` | Validado contra Turnstile en el back | 400, mensaje "No pudimos verificar que no eres un robot" |

Si el correo ya existe (sin distinguir mayúsculas): 409, mensaje "Ya hay una cuenta con este correo".

Turnstile solo se puede resolver en un navegador. Por eso la verificación se prueba con un verificador falso en las pruebas del back, y el registro real se prueba desde la página.

Éxito: 201, cookie de sesión (ver tabla de cookie) y cuerpo con la clave `usuario` que contiene `nombre` y `email`.

### Cookie de sesión

| Atributo | Valor |
| --- | --- |
| Nombre | `sesion` |
| Valor | Token aleatorio de 32 bytes en base64url. En D1 se guarda solo su SHA-256 |
| `HttpOnly` | sí |
| `Secure` | sí |
| `SameSite` | `Lax` |
| `Path` | `/` |
| Duración | 7 días (604800 segundos) |

### `POST /api/login`

Cuerpo: `email` y `password`.

| Situación | Respuesta | Efecto en D1 |
| --- | --- | --- |
| Cuenta con `bloqueado_hasta` en el futuro | 429, "Cuenta bloqueada por 15 minutos". No revisa la contraseña | ninguno |
| Correo inexistente o contraseña incorrecta | 401, siempre "Correo o contraseña incorrectos" | `intentos_fallidos` sube en 1 |
| Quinto intento fallido | 401 | `bloqueado_hasta` = ahora + 15 minutos; `intentos_fallidos` vuelve a 0 |
| Credenciales correctas | 200, cookie y cuerpo igual que el registro | `intentos_fallidos` vuelve a 0; se crea una sesión |

### `POST /api/logout`

Borra la sesión en D1 y responde 204 con la cookie `sesion` vacía y duración 0.

### `GET /api/me`

200 con la clave `usuario` (`nombre`, `email`). Sin cookie, con un token desconocido o con la sesión vencida: 401.

## Progreso (todas requieren sesión)

El usuario se obtiene siempre de la cookie a través del módulo `cuentas`. **NUNCA** se acepta un identificador de usuario en el cuerpo ni en la URL.

### `GET /api/progreso`

200 con la clave `progreso`: lista de filas con `codigo`, `estado` y `actualizadoEn` (ISO 8601 UTC).

### `PUT /api/progreso/:codigo`

Cuerpo: campo `estado` con valor `aprobado` o `desaprobado`. Inserta la fila o actualiza la existente.

| Situación | Respuesta |
| --- | --- |
| `estado` con otro valor o ausente | 400 |
| Curso inexistente | 404 |
| Éxito | 200 con `codigo`, `estado`, `actualizadoEn` |

### `DELETE /api/progreso/:codigo`

Vuelve el curso a pendiente. Responde 204 aunque la fila no existiera.

### `POST /api/progreso/importar`

Cuerpo: campo `progreso`, lista de filas con `codigo` y `estado`.

- Solo agrega cursos que la cuenta no tiene; los existentes no cambian.
- Los códigos inexistentes se ignoran.
- Respuesta 200 con `agregados` (número) e `ignorados` (lista de códigos inexistentes, sin repetir y ordenados).
- Si un código se repite, cuenta su primera fila.

| Situación | Respuesta |
| --- | --- |
| Sin sesión (aunque el cuerpo no sea válido) | 401 |
| Cuerpo no JSON, `progreso` que no es lista o con más de 100 filas | 400 |
| Una fila sin `codigo` de texto o con `estado` distinto de `aprobado`/`desaprobado` | 400, sin escribir nada |
| Éxito | 200 con `agregados` e `ignorados` |

- Usa como máximo 2 consultas a D1, además de la lectura de la sesión: una al módulo `catalogo` (`existenCursos`) para saber qué códigos existen y una sola inserción que ignora los cursos que la cuenta ya tiene. Nunca una consulta por curso.
- El back no revisa la coherencia con los prerrequisitos: el front envía solo filas coherentes (regla R14, HU20).

## Cómo probar la API

- No hay entorno local. Despliega por MCP (back y luego front) y usa `curl -i` contra `https://malla-front-e07.<subdominio>.workers.dev/api/...`. Muestra la salida completa.
- Para rutas con sesión, guarda la cookie del login con la opción de archivo de cookies de `curl` y reutilízala.
- Usa cuentas de prueba con correos que empiecen con `prueba-`. No borres filas sin permiso del usuario.
