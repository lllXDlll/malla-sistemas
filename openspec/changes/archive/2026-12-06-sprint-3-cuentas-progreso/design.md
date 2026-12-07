# Design

## Context

Para la motivación, ver proposal.md, sección "Why". Estado actual:

- **Back**: solo tiene el módulo `catalogo`. La raíz de composición `src/index.js` arma un router con sus rutas.
- **Utilidades compartidas** (`src/shared/http/`): `router.js` (404, 405 con `Allow` y mapeo de errores), `respuestas.js` (`json`, `sinContenido`, `errorJson`) y `mapear-error.js`. Los errores de dominio, incluidos `ErrorNoAutenticado`, `ErrorConflicto` y `ErrorBloqueado`, ya existen en `src/shared/errores-dominio.js`.
- **Front**: `main.js` usa `crearProgresoLocal()`. `marcar-estado.js` persiste los cambios con `persistir(anteriores, nuevos)` haciendo `quitar` y `guardar` uno por uno, pero no maneja errores.
- **Restricciones de entorno**:
  - No hay entorno local: todo se prueba desplegando por MCP.
  - El plan gratuito da 10 ms de CPU por petición (P07).
  - No se agregan dependencias npm.
- **Reglas de arquitectura**: `back/AGENTS.md`, `front/AGENTS.md` y `docs/01-ARQUITECTURA.md` secciones 3 y 4.

## Goals / Non-Goals

**Goals:**
- Los módulos `cuentas` y `progreso` respetan las 4 capas y las fronteras: `progreso` usa solo las API públicas de `catalogo` y `cuentas`.
- Toda la lógica se prueba en Node con repositorios y verificadores falsos, sin D1 ni Turnstile reales.
- Las peticiones de contraseña (registro y login) caben en el límite de CPU.
- El front cambia de invitado a cuenta sin tocar la UI de la malla: solo cambia el adaptador de progreso.

**Non-Goals:**
- Importar el avance del invitado al entrar (HU20, Sprint 5).
- Limpiar las sesiones vencidas de D1. Quedan como filas inertes: la consulta las descarta por fecha y el agente no hace DELETE masivos sin permiso.
- Recuperar la contraseña (P11), cambiar el nombre o borrar la cuenta.
- Limitar la cantidad de peticiones por IP. El bloqueo es por cuenta, como pide la HU18.

## Decisions

### D1. Migraciones

Esquema según `docs/03-DATOS.md` sección 2:

- `usuarios.email`:
  - Es `TEXT NOT NULL UNIQUE COLLATE NOCASE` y además se guarda recortado y en minúsculas.
  - Así la unicidad sin distinguir mayúsculas la impone D1 y no depende de una carrera entre "leer y luego insertar".
  - El caso de uso detecta el conflicto antes de insertar para dar el 409 con su mensaje. Si la inserción choca con el índice único, el repositorio lo traduce también a `ErrorConflicto`.
- `sesiones`:
  - `usuario_id` es `REFERENCES usuarios(id) ON DELETE CASCADE`.
  - Tiene un índice por `usuario_id`.
- `progreso`:
  - Clave primaria `(usuario_id, curso_codigo)` y `CHECK (estado IN ('aprobado','desaprobado'))`.
  - Claves foráneas a `usuarios` (en cascada) y a `cursos`.
- Todo con `CREATE TABLE IF NOT EXISTS`. Se aplica con el procedimiento M, que solo agrega.

### D2. Módulo `cuentas`

| Capa | Archivos |
| --- | --- |
| `domain/` | `politica.js`: valida nombre, correo y contraseña; normaliza el correo; decide el bloqueo con funciones puras como `registrarFallo` (intentos y ahora → nuevos intentos y `bloqueadoHasta`) y `estaBloqueado` |
| `application/` | `registrar-usuario.js`, `iniciar-sesion.js`, `cerrar-sesion.js`, `obtener-usuario-de-sesion.js` |
| `infrastructure/` | `repositorio-usuarios-d1.js` (usuarios y sesiones), `hasher-pbkdf2.js`, `verificador-turnstile.js`, `tokens.js` (token aleatorio y SHA-256) |
| `http/` | `rutas.js` |
| `index.js` | Expone `rutas` y `usuarioDeSesion(request)` |

- Los casos de uso reciben por parámetro:
  - `repositorio`, `hasher` (`derivar(password, sal)` y `verificar(password, sal, hash)`).
  - `verificadorTurnstile` (`verificar(token, ip)`) y `tokens` (`generar()` y `huella(token)`).
  - `reloj` (`ahora()`): sirve para probar el bloqueo y el vencimiento sin esperar.
- `usuarioDeSesion(request)`:
  - Lee la cookie con `shared/http/cookies.js` y busca la sesión por huella, con `expira_en > ahora`.
  - Devuelve `{ id, nombre, email }`, o lanza `ErrorNoAutenticado`.
  - La usan `GET /api/me`, el logout y el módulo `progreso`.
- **Alternativa descartada**: un middleware de sesión en el router. Se descartó porque mezclaría `cuentas` con `shared` y porque `progreso` debe depender de `cuentas` solo por su `index.js`.

### D3. Hash de contraseña

- PBKDF2-SHA256 con `crypto.subtle.deriveBits`, 256 bits y sal de 16 bytes. Hash y sal se guardan en base64.
- Las iteraciones son una constante exportada en `hasher-pbkdf2.js`: 100 000 hasta medir (P07).
- La comparación se hace en tiempo constante, recorriendo los bytes completos con XOR acumulado.
- **Login con correo inexistente**: se deriva igual un hash contra una sal fija, para que el tiempo de respuesta no revele qué correos existen.
- **Costo**: cada login fallido o exitoso hace una sola derivación.
- **Medición** (tarea 3.2):
  - Primero en Node: el tiempo de `deriveBits` con 100 000 iteraciones, como referencia.
  - Luego desplegado: se registra y se entra con una cuenta `prueba-` y se revisa que no haya error 1102. Si la API de analíticas de Workers lo permite, se lee el tiempo de CPU por MCP, en solo lectura.
  - Si se excede el límite, se bajan las iteraciones y se avisa al usuario antes de seguir.

### D4. Turnstile

- **Verificación en el back**: `verificador-turnstile.js` hace un POST a `https://challenges.cloudflare.com/turnstile/v0/siteverify` con `secret`, `response` y `remoteip` (de `CF-Connecting-IP`, que llega intacta por el Service Binding).
- **Errores**: cualquier fallo, sea `success:false`, un error de red o la falta del secreto, se trata como token rechazado. El resultado es un 400 con "No pudimos verificar que no eres un robot".
- **Orden en el registro**: Turnstile se valida después de las validaciones de formato y antes de consultar D1. Así una petición mal formada no gasta la llamada externa y una sin verificar no toca la base.
- **En el front**: script `https://challenges.cloudflare.com/turnstile/v0/api.js` y un div `cf-turnstile` con la clave de sitio, solo en la pestaña de registro. El token se lee del campo oculto `cf-turnstile-response`. Después de un error se reinicia el widget con `turnstile.reset()`, porque cada token sirve una sola vez.
- **Procedimiento T** (una llamada a `execute`):
  - Crea el widget en modo `managed` para el dominio `malla-front-e07.jorsh-salvatierra-27.workers.dev`.
  - Guarda el secreto con el endpoint de secretos del Worker.
  - Devuelve solo la clave de sitio.

### D5. Cookies y lectura del cuerpo

- `shared/http/cookies.js` expone:
  - `leerCookie(request, nombre)`.
  - `cookieSesion(token)`: devuelve el texto exacto de `Set-Cookie`.
  - `cookieSesionVencida()`: `sesion=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`.
- `shared/http/cuerpo.js` expone `leerJson(request)`. Lanza `ErrorValidacion` si el cuerpo no es un objeto JSON.
- Las rutas de `cuentas` y `progreso` usan los dos archivos. Ninguno conoce las reglas de negocio.

### D6. Módulo `progreso`

| Capa | Archivos |
| --- | --- |
| `domain/` | `estado.js`: `validarEstado` y `ESTADOS` |
| `application/` | `listar-progreso.js`, `guardar-estado.js`, `quitar-estado.js` |
| `infrastructure/` | `repositorio-progreso-d1.js`: el `upsert` usa `INSERT ... ON CONFLICT(usuario_id, curso_codigo) DO UPDATE` y el borrado filtra siempre por `usuario_id` |
| `http/` | `rutas.js`: llama primero a `cuentas.usuarioDeSesion(request)` y pasa `usuario.id` al caso de uso |

- `guardar-estado` sigue este orden:
  1. Valida el estado (400).
  2. Confirma el curso con `catalogo.existeCurso` (404).
  3. Hace el upsert.
- La sesión se resuelve antes de leer el cuerpo, así una petición sin cookie da 401 aunque su cuerpo sea inválido. Esto sigue el recorrido de ejemplo de `docs/01` sección 3: 401 antes que 400 de estado.
- **Raíz de composición**: `crearModuloProgreso({ env, catalogo, cuentas })`. Solo `src/index.js` arma los tres módulos y junta las rutas.

### D7. Adaptadores del front

- **`api-cliente.js`** suma `enviarJson(metodo, ruta, cuerpo)`:
  - Usa la misma traducción de errores a `ErrorApi`.
  - Devuelve `null` en las respuestas 204.
  - Usa `credentials: 'same-origin'`, el valor por defecto, para que viaje la cookie.
- **`cuentas-api.js`**: `usuarioActual()` devuelve el usuario, o `null` ante un 401. También expone `registrar(datos)`, `iniciarSesion(datos)` y `cerrarSesion()`.
- **`progreso-remoto.js`**: misma interfaz que `progreso-local`.
  - `listar()` convierte `{ progreso: [...] }` al diccionario `{ codigo: estado }` que espera `marcar-estado`.
  - `guardar` hace PUT y `quitar` hace DELETE.
  - Los errores se propagan como `ErrorApi`, sin tragarlos.
- **`main.js`**:
  1. Llama a `cuentas.usuarioActual()` en paralelo con el catálogo.
  2. Si hay usuario, usa `crearProgresoRemoto` y muestra su nombre en la barra.
  3. Si no, usa `crearProgresoLocal` y muestra "Iniciar sesión".
  4. Si `/api/me` falla por red, cae a modo invitado: la malla sigue usable.
- **`acceso.html`** tiene su propia raíz, `js/acceso-main.js`:
  - Ahí se conectan `ui/acceso.js` y `cuentas-api`. Se usa una raíz separada para no cargar la malla en la página de acceso.
  - Si `usuarioActual()` ya devuelve un usuario, lleva a `index.html`.
  - Hay que actualizar el árbol de `docs/01` con este archivo.
- **`ui/sesion.js`** pinta la barra (invitado o nombre con "Cerrar sesión") y recibe el callback `alCerrarSesion`. `main.js` lo conecta con `cuentas.cerrarSesion()` y luego `location.reload()`.

### D8. Revertir un guardado fallido en `marcar-estado`

- `persistir(anteriores, nuevos)` lleva la lista de operaciones aplicadas.
- Si una falla:
  1. Deshace las aplicadas en orden inverso: el `guardar` de un curso que antes no existía se deshace con `quitar`, y el `quitar` o el cambio de un curso se deshace con `guardar(codigo, anteriores[codigo])`. Los errores al deshacer se ignoran.
  2. Restaura `estados = anteriores`.
  3. Relanza el error.
- `confirmar` y `aprobarSemestre` dejan pasar el error.
- **En `main.js`**:
  - Captura el error, vuelve a pintar el modelo con los estados anteriores y muestra el aviso en una región `role="alert"` agregada a `index.html`.
  - Con un `ErrorApi` de status 401 muestra "Tu sesión terminó. Inicia sesión otra vez." y un enlace a `acceso.html`.
  - Con cualquier otro error muestra "No se pudo guardar el cambio. Intenta de nuevo.".
- **Alternativa descartada**: volver a leer `GET /api/progreso` tras el fallo. Se descartó porque deja la pantalla en un estado intermedio si la escritura parcial sí se aplicó, y porque sin red tampoco funciona.
- **Normalización al cargar**: `cargar()` sigue normalizando (R14) y persistiendo, pero si esa escritura falla no se bloquea la carga: se muestra el avance normalizado y el aviso de error.
- **Orden de escritura**: las escrituras de un cambio van una tras otra, no en paralelo. Una cascada típica es de 1 a 5 cursos; "Aprobar semestre" llega hasta 7. Hacerlas en orden permite saber cuáles deshacer.

## Risks / Trade-offs

- **PBKDF2 excede los 10 ms de CPU y aparece el error 1102.** Mitigación: se mide antes de cerrar la tarea 3.2. Si falla, se bajan las iteraciones, se avisa al usuario de la compensación de seguridad y se anota en P07.
- **El modo `managed` de Turnstile puede pedir un desafío en Chrome headless, lo que impide automatizar el registro.** Mitigación: el registro se prueba con verificador falso en Node y, en el navegador, lo hace el usuario. El login, el progreso y el 401 sí se prueban con `curl` y CDP.
- **Varias escrituras seguidas por un cambio dan latencia visible en una cascada larga.** Mitigación: la pantalla se actualiza al confirmar y se revierte solo si algo falla. El endpoint de importar en lote llega en el Sprint 5.
- **Las sesiones vencidas se acumulan en D1.** Mitigación: volumen despreciable en la demo. Una limpieza programada queda como mejora futura, con permiso del usuario.
- **Si los usuarios se borraran a mano, las claves foráneas en cascada no actúan sin `PRAGMA foreign_keys`.** Mitigación: D1 activa las claves foráneas por defecto. Además, el sistema no borra usuarios.
- **El widget queda atado al dominio `workers.dev` actual.** Mitigación: si cambia el dominio, se actualiza el widget con permiso del usuario.

## Migration Plan

1. Procedimiento M: aplicar `0002_cuentas.sql` y `0003_progreso.sql`. Solo agregan tablas; el catálogo no cambia.
2. Procedimiento T: crear el widget y guardar el secreto en el back.
3. Procedimiento B: desplegar el back con `keep_bindings: ["secret_text"]` y verificar la lista de secretos.
4. Procedimiento F: desplegar el front con `acceso.html` y los adaptadores nuevos.
5. **Rollback**: volver a desplegar la versión anterior de cada Worker con B y F. Las tablas nuevas pueden quedarse: el código anterior no las usa.

## Open Questions

- ¿La API de analíticas de Workers permite leer el tiempo de CPU por MCP sin permisos extra? Si no, la medición desplegada se limita a confirmar que no aparece el error 1102 y a anotar el tiempo de respuesta. No cambia las tareas.
