# Tasks

## 1. Migraciones (3.1)

- [x] 1.1 Escribir `back/migrations/0002_cuentas.sql` (`usuarios` con `email` `UNIQUE COLLATE NOCASE` y `sesiones` con índice por `usuario_id`) y `0003_progreso.sql` (`progreso` con PK compuesta, `CHECK` de estado y FKs), según `docs/03-DATOS.md` §2 y design D1. Verificar que todo usa `IF NOT EXISTS` y no lleva DROP, DELETE ni UPDATE.
- [x] 1.2 Aplicar las dos migraciones con el procedimiento M. Verificar por MCP, en solo lectura:
  - Existen `usuarios`, `sesiones` y `progreso`.
  - `d1_migrations` lista las 3 migraciones.
  - Los conteos del catálogo de `docs/03-DATOS.md` §7 no cambian.
- [x] 1.3 Commit y push del grupo.

## 2. Medición de PBKDF2 (3.2, P07)

- [x] 2.1 Medir en Node `crypto.subtle.deriveBits` PBKDF2-SHA256 con 100 000 iteraciones: tiempo antes y después, promedio de 5 corridas. Mostrar el resultado al usuario y anotarlo en `docs/PROGRESO.md`.
- [x] 2.2 Crear `back/src/modules/cuentas/infrastructure/hasher-pbkdf2.js`:
  - `ITERACIONES` exportada, sal de 16 bytes y 256 bits.
  - `derivar` y `verificar`, con comparación en tiempo constante.
  - Hash simulado para correos inexistentes.
  - Verificar con pruebas que dos derivaciones con distinta sal difieren, que `verificar` acepta la contraseña correcta y rechaza otra, y que el resultado está en base64.

## 3. Módulo cuentas (3.3)

- [x] 3.1 Agregar `back/src/shared/http/cookies.js` (`leerCookie`, `cookieSesion`, `cookieSesionVencida`) y `shared/http/cuerpo.js` (`leerJson`, 400 si no es un objeto JSON). Verificar con pruebas en `back/test/shared/` que la cookie tiene exactamente `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800` y que leer una cookie entre varias funciona.
- [x] 3.2 Crear `cuentas/domain/politica.js`: validación de nombre, correo y contraseña, normalización del correo, y `registrarFallo` y `estaBloqueado` como funciones puras. Verificar con pruebas:
  - Nombre de 0 y de 101 caracteres.
  - Contraseña de 7 y de 8 caracteres.
  - Correo inválido.
  - 4 fallos sin bloqueo y el quinto con bloqueo de 15 minutos e intentos en 0.
- [x] 3.3 Crear `cuentas/infrastructure/tokens.js` (32 bytes en base64url y huella SHA-256 en hex), `verificador-turnstile.js` (siteverify; cualquier fallo es rechazo) y `repositorio-usuarios-d1.js` (consultas con parámetros enlazados; un choque con el índice único se traduce a `ErrorConflicto`). Verificar con pruebas usando un `fetch` falso y un D1 falso que registre el SQL y los parámetros, sin concatenar valores.
- [x] 3.4 Crear los casos de uso `registrar-usuario`, `iniciar-sesion`, `cerrar-sesion` y `obtener-usuario-de-sesion`, con un reloj inyectado. Verificar con repositorios falsos en memoria:
  - Registro correcto con sesión creada.
  - 409 con el correo en mayúsculas.
  - Turnstile rechazado sin tocar el repositorio.
  - Login correcto que pone los intentos en 0.
  - El mismo mensaje para un correo inexistente y para una contraseña incorrecta.
  - 429 durante el bloqueo sin verificar la contraseña.
  - Bloqueo vencido.
  - El logout borra la sesión.
  - Una sesión vencida o un token desconocido dan `ErrorNoAutenticado`.
- [x] 3.5 Crear `cuentas/http/rutas.js` y `cuentas/index.js` (`rutas` y `usuarioDeSesion`), y sumarlos a `back/src/index.js`. Verificar con pruebas de rutas:
  - Registro: 201 con `Set-Cookie`.
  - Login: 200, 401 y 429.
  - Logout: 204 con la cookie vencida, y 401 sin sesión.
  - `GET /api/me`: 200 y 401.
  - 405 con `Allow`.
  - Las respuestas no incluyen `id`, hash ni sal.
  - `npm test -w back` pasa.
- [x] 3.6 Commit y push del grupo.

## 4. Turnstile (3.4)

- [x] 4.1 Aplicar el procedimiento T en una sola llamada `execute`: crear el widget `managed` para el dominio del front, guardar `TURNSTILE_SECRET` en `malla-api-e07` y devolver solo la clave de sitio. Verificar por MCP que la lista de secretos del back muestra el nombre `TURNSTILE_SECRET` (solo el nombre) y anotar la clave de sitio en `docs/PROGRESO.md`.

## 5. Módulo progreso (3.5)

- [x] 5.1 Crear `progreso/domain/estado.js`, los casos de uso `listar-progreso`, `guardar-estado` y `quitar-estado`, y `infrastructure/repositorio-progreso-d1.js` (upsert con `ON CONFLICT`; toda consulta filtra por `usuario_id`). Verificar con pruebas con repositorio y catálogo falsos:
  - Estado inválido da 400.
  - Curso inexistente da 404.
  - El upsert cambia el estado.
  - El borrado de una fila inexistente no falla.
  - Las cuentas A y B están aisladas.
- [x] 5.2 Crear `progreso/http/rutas.js` (la sesión se resuelve antes de leer el cuerpo) y `progreso/index.js`. Conectar en `src/index.js` con `catalogo` y `cuentas`. Verificar con pruebas:
  - Sin cookie: 401 en las tres rutas.
  - PUT: 200 con `codigo`, `estado` y `actualizadoEn`.
  - DELETE: 204.
  - `POST /api/progreso/IS-281`: 405 con `Allow: DELETE, PUT`.
  - `npm test` en la raíz pasa.
- [x] 5.3 Desplegar el back (procedimiento B, con `keep_bindings: ["secret_text"]`). Verificar con `curl -i` en la URL pública:
  - `GET /api/progreso` sin cookie: 401.
  - `GET /api/me` sin cookie: 401.
  - Login con un correo inexistente: 401 "Correo o contraseña incorrectos".
  - La lista de secretos sigue con `TURNSTILE_SECRET`.
- [x] 5.4 Commit y push de los grupos 4 y 5.

## 6. Front: acceso, sesión y progreso remoto (3.6)

- [x] 6.1 Extender `infraestructura/api-cliente.js` con `enviarJson(metodo, ruta, cuerpo)` (204 da `null`; los errores se traducen a `ErrorApi`). Crear `infraestructura/cuentas-api.js` (`usuarioActual` devuelve `null` ante un 401) y `infraestructura/progreso-remoto.js` (lista convertida a diccionario, PUT y DELETE). Verificar con pruebas usando un `fetch` falso: métodos, rutas, cuerpos y conversión de errores.
- [x] 6.2 En `aplicacion/marcar-estado.js`, revertir un guardado fallido (design D8): deshacer en orden inverso, restaurar los estados y relanzar el error. Que `cargar` no se bloquee si falla la escritura de normalización. Verificar con pruebas usando un progreso falso que falla en la primera escritura, en la segunda escritura de una cascada y en `aprobarSemestre`, comprobando los estados y las operaciones de deshacer.
- [x] 6.3 Copiar `stitch/acceso/code.html` a `front/public/acceso.html`:
  - Quitar la configuración repetida de Tailwind y usar `js/tailwind-config.js`.
  - Enlaces de navegación a `index.html`, `planificador.html` y `avance.html`.
  - Widget de Turnstile con la clave de sitio, solo en el registro.
  - Regiones de mensaje con `role="alert"`.
  - Atributos `data-*`.
  - Crear `ui/acceso.js` (pestañas con teclado, envío, botón deshabilitado mientras espera, mensajes, `turnstile.reset()` tras un error) y `js/acceso-main.js` (si ya hay sesión, va a `index.html`).
  - Verificar con pruebas de `ui/acceso.js` sobre un DOM simulado como en `malla.test.js`, si es viable, y en Chrome headless contra el servidor local: cambio de pestaña, 401 visible y nada de errores de consola.
- [x] 6.4 Agregar a `index.html` la zona de sesión de la barra ("Iniciar sesión", o nombre y "Cerrar sesión") y la región de error de guardado. Crear `ui/sesion.js`. En `main.js`:
  - Elegir el adaptador según `cuentas.usuarioActual()`.
  - Caer a modo invitado si `/api/me` falla por red.
  - Cerrar sesión y recargar.
  - Mostrar los mensajes de error y de sesión terminada.
  - Verificar en Chrome headless con `servir.mjs` extendido para simular `/api/me` y `/api/progreso`: con sesión, marcar un curso envía un PUT; un PUT que falla revierte la tarjeta y muestra el mensaje; un 401 muestra el enlace a `acceso.html`; sin sesión, todo sigue igual que en el Sprint 2. Revisar también la vista móvil.
- [x] 6.5 Actualizar `docs/01-ARQUITECTURA.md` (árbol con `acceso-main.js`, `cuentas-api.js` y `ui/sesion.js`). Verificar que `npm test` pasa. Commit y push del grupo.

## 7. Despliegue y verificación (3.7, 3.8)

- [x] 7.1 Desplegar el back (B) y luego el front (F). Verificar:
  - `curl -I /acceso.html` da 200.
  - `curl -i /api/cursos` da 200.
  - `GET /api/progreso` sin cookie da 401.
- [x] 7.2 Verificación del usuario en el navegador (demo del sprint):
  - Crear una cuenta con correo `prueba-...`, cerrar sesión y volver a entrar.
  - Con esa cuenta, verificar con `curl -i` que el login da `Set-Cookie` con `HttpOnly` y `Secure`, y que `GET /api/progreso` con la cookie da 200.
  - Confirmar que no hubo error 1102 y anotar en `docs/PROGRESO.md` el tiempo de respuesta o el tiempo de CPU del registro y el login, para cerrar la medición desplegada de P07.
  - Aprobar IS-281 en un navegador y verlo aprobado en otro con la misma cuenta.
  - Ver la cookie `HttpOnly` en las herramientas de desarrollo.
  - Comprobar que 5 intentos fallidos bloquean la cuenta.
  - Anotar la confirmación.
- [x] 7.3 Por MCP, en solo lectura: contar las filas de `usuarios` y leer el estado de IS-281 en `progreso` para esa cuenta, sin mostrar hashes ni correos completos. Verificar que coincide con lo que se ve en pantalla.
- [x] 7.4 Cerrar la documentación:
  - `docs/PROGRESO.md`: HU17, HU18 y HU19 hechas, y entrada de cierre del Sprint 3.
  - `docs/07-PENDIENTES.md`: P07 resuelto con la medición, y P10 y P12 con su defecto aplicado y anotado, sin marcarlos como resueltos.
  - Commit y push.

## Workflow follow-up

- Archivar el cambio (`/openspec-archive-change`) cuando el usuario confirme la demo, sincronizando las specs `cuentas-api`, `progreso-api`, `acceso-vista`, `registro-avance` y `despliegue-workers`.
