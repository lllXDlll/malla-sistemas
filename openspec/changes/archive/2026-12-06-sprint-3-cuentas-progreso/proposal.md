# Proposal

## Why

Hoy el avance vive solo en el localStorage de un navegador: el estudiante no puede ver en el celular lo que marcó en la laptop, y cualquiera que use ese navegador lo ve y lo cambia. El Sprint 3 (HU17, HU18, HU19 de `docs/05-HISTORIAS.md`) agrega cuentas y guarda el avance de cada estudiante en D1, para que sea suyo y lo vea igual desde cualquier dispositivo.

## What Changes

- **Migraciones** `0002_cuentas.sql` (`usuarios`, `sesiones`) y `0003_progreso.sql` (`progreso`) según `docs/03-DATOS.md` sección 2, aplicadas con el procedimiento M.
- **Medición de PBKDF2** (pendiente P07): 100 000 iteraciones medidas primero en Node y luego en el Worker desplegado. La medición se anota en `docs/PROGRESO.md`. Si aparece el error 1102, se bajan las iteraciones y se avisa al usuario.
- **Módulo `cuentas` del back** (4 capas):
  - Rutas `POST /api/registro`, `POST /api/login`, `POST /api/logout` y `GET /api/me`.
  - Contraseña guardada con PBKDF2-SHA256 y sal propia.
  - Cookie `sesion`: `HttpOnly`, `Secure`, `SameSite=Lax`, 7 días. En D1 solo se guarda el SHA-256 del token.
  - Bloqueo de 15 minutos tras 5 intentos fallidos.
  - Turnstile al registrarse.
  - Expone `usuarioDeSesion(request)`.
- **Turnstile** (procedimiento T): un widget nuevo, su secreto `TURNSTILE_SECRET` solo en el back y la clave de sitio en `acceso.html`.
- **Módulo `progreso` del back** (4 capas):
  - Rutas `GET /api/progreso`, `PUT /api/progreso/:codigo` y `DELETE /api/progreso/:codigo`.
  - El usuario sale siempre de la sesión (`cuentas.usuarioDeSesion`) y el curso se valida con `catalogo.existeCurso`.
- **Utilidades compartidas del back**: leer y escribir cookies, y leer el cuerpo JSON (400 si no es JSON).
- **Front**:
  - Página `acceso.html`, adaptada de `stitch/acceso`, con pestañas de ingreso y registro.
  - Adaptadores `infraestructura/cuentas-api.js` y `infraestructura/progreso-remoto.js`, con la misma interfaz que `progreso-local`.
  - La barra superior de la malla muestra "Iniciar sesión" o el nombre del usuario y "Cerrar sesión".
  - `main.js` usa el avance de la cuenta si `GET /api/me` responde 200 y el local si no.
  - Si un guardado falla, la malla vuelve al estado anterior y muestra un error.
- **Despliegue**: back (B) y luego front (F). Verificación de solo lectura por MCP: conteo de `usuarios` y la fila de IS-281 en `progreso`.
- Fuera de alcance:
  - Importar el avance del invitado al entrar (`POST /api/progreso/importar`, HU20, Sprint 5).
  - Recuperar la contraseña (P11).
  - Sincronizar la casilla de inglés (P09, que aún no existe).
- Pendientes con defecto aplicado:
  - P10: se acepta cualquier correo válido, no solo institucional.
  - P12: se escribe en D1; el usuario lo confirma con su docente.

## Capabilities

### New Capabilities

- `cuentas-api`: registro, inicio y cierre de sesión, usuario actual, cookie de sesión, bloqueo por intentos y verificación con Turnstile.
- `progreso-api`: lectura y escritura del avance de cada cuenta en D1, siempre ligado a la sesión.
- `acceso-vista`: página de ingreso y registro, y estado de la sesión en la barra superior de la malla.

### Modified Capabilities

- `registro-avance`:
  - Con sesión, el avance se guarda en la cuenta en lugar del navegador.
  - Si un guardado falla, el cambio se revierte con un mensaje de error.
- `despliegue-workers`: el secreto de Turnstile vive solo en el back y sobrevive a cada despliegue.

## Impact

- **Back** (`documentos/malla-sistemas/back`):
  - Nuevos: `migrations/0002_cuentas.sql`, `migrations/0003_progreso.sql`, `src/modules/cuentas/**`, `src/modules/progreso/**` y `src/shared/http/cookies.js`.
  - Cambia `src/index.js`, la raíz de composición, que suma los dos módulos.
  - Pruebas nuevas en `test/cuentas/`, `test/progreso/` y `test/shared/`.
- **Front** (`documentos/malla-sistemas/front/public`):
  - Nuevos: `acceso.html`, `js/acceso-main.js`, `js/ui/acceso.js`, `js/ui/sesion.js`, `js/infraestructura/cuentas-api.js` y `js/infraestructura/progreso-remoto.js`.
  - Cambian `js/infraestructura/api-cliente.js` (métodos con cuerpo), `js/aplicacion/marcar-estado.js` (revertir si falla), `js/main.js` e `index.html` (barra de sesión y aviso de error).
- **Cloudflare**:
  - Tres tablas nuevas en D1 `malla-sistemas-e07`.
  - Un widget de Turnstile.
  - El secreto `TURNSTILE_SECRET` en `malla-api-e07`.
  - Versiones nuevas de los dos Workers.
- **Docs**:
  - `docs/PROGRESO.md`: medición de PBKDF2, clave de sitio y cierre de historias.
  - `docs/01-ARQUITECTURA.md`: árbol de archivos con la nueva entrada `acceso-main.js`.
  - `docs/07-PENDIENTES.md`: P07 resuelto con la medición.
- **Dependencias**: ninguna nueva. PBKDF2 y SHA-256 usan `crypto.subtle`, y Turnstile se carga por script desde `challenges.cloudflare.com`.
