# 01. Arquitectura

Decisiones cerradas. No las cambies sin que el usuario lo pida. Este documento describe qué construir; el código lo escribes tú siguiendo estas reglas.

| Nivel | Decisión |
| --- | --- |
| Despliegue | 2 Workers: `malla-front-e07` (front) y `malla-api-e07` (back), unidos por Service Binding |
| Back | Monolito modular: módulos `catalogo`, `cuentas`, `progreso`, más `shared` |
| Código | Clean Architecture en ambos Workers |
| Datos | Una base D1: `malla-sistemas-e07`, solo accesible desde el back |
| Front | HTML/CSS de Google Stitch + JavaScript en módulos ES, sin framework ni bundler |
| Repositorio | Monorepo con npm workspaces: carpetas `back/` y `front/` |
| Herramientas | MCP `cloudflare` para todo lo que toca Cloudflare (sección 6). Node.js para las pruebas. Sin Wrangler |

## 1. Topología

```
Navegador
   │  https://malla-front-e07.<cuenta>.workers.dev
   ▼
malla-front-e07
   ├─ /, /acceso.html, /js/*, /css/*  -> Static Assets (no ejecuta código)
   └─ /api/*                          -> reenvío al back por Service Binding
                                            │ red interna de Cloudflare
                                            ▼
                                   malla-api-e07 (sin URL pública)
                                   catalogo · cuentas · progreso · shared
                                            │ binding DB
                                            ▼
                                   D1 malla-sistemas-e07
```

### Por qué el front reenvía `/api/*`

- `workers.dev` está en la Public Suffix List: `malla-front-e07.x.workers.dev` y `malla-api-e07.x.workers.dev` son sitios distintos. Si el navegador llamara al back directamente, la cookie de sesión sería de terceros y los navegadores la bloquean. Con el reenvío, front y API comparten origen.
- No hace falta CORS.
- El back no queda expuesto a Internet.
- Los archivos estáticos no ejecutan código; el Worker del front solo corre en `/api/*`.

## 2. Estructura del repositorio

Crea exactamente esta estructura. Si necesitas un archivo nuevo, ubícalo según la capa que le corresponde y actualiza este árbol.

```
malla-sistemas/
├── AGENTS.md
├── package.json                     workspaces back y front, script de pruebas
├── .gitignore                       node_modules
├── docs/
├── stitch/                          exportación de Google Stitch (la entrega el usuario; no se modifica)
├── back/
│   ├── AGENTS.md
│   ├── package.json
│   ├── migrations/                  una migración por módulo (ver docs/03)
│   ├── seed/                        datos del plan (ver docs/03)
│   ├── src/
│   │   ├── index.js                 raíz de composición
│   │   ├── shared/
│   │   │   ├── errores-dominio.js
│   │   │   └── http/                router, respuestas, cookies, cuerpo JSON, mapeo de errores
│   │   └── modules/
│   │       ├── catalogo/            domain/ application/ infrastructure/ http/ index.js
│   │       ├── cuentas/             domain/ application/ infrastructure/ http/ index.js
│   │       └── progreso/            domain/ application/ (listar, guardar, quitar, importar-progreso) infrastructure/ http/ index.js
│   └── test/
└── front/
    ├── AGENTS.md
    ├── package.json
    ├── src/index.js                 solo reenvío
    ├── public/
    │   ├── index.html               Stitch: malla
    │   ├── acceso.html              Stitch: login y registro
    │   ├── avance.html              Stitch: mi avance
    │   ├── planificador.html        Stitch: matrícula
    │   ├── css/
    │   └── js/
    │       ├── main.js              raíz de composición del navegador (index.html)
    │       ├── acceso-main.js       raíz de composición de acceso.html
    │       ├── avance-main.js       raíz de composición de avance.html
    │       ├── planificador-main.js raíz de composición de planificador.html (solo lee el avance)
    │       ├── dominio/             elegibilidad, caminos, coherencia, carga, avance-grado, busqueda, respaldo
    │       ├── aplicacion/          marcar-estado, simular-desaprobado, armar-carga, importar-avance, subir-avance
    │       ├── infraestructura/     api-cliente, catalogo-api, cuentas-api, progreso-local, progreso-remoto, ingles-local, subida-pospuesta, turnstile-widget
    │       └── ui/                  malla, detalle, consecuencias, avance, planificador, respaldo, subir-avance, acceso, sesion, lineas-svg
    └── test/
```

## 3. Back: módulos y fronteras

| Módulo | Tablas propias | Rutas | Qué expone en su `index.js` |
| --- | --- | --- | --- |
| `catalogo` | `cursos`, `prerrequisitos`, `requisitos_grado` | `GET /api/cursos`, `GET /api/cursos/:codigo`, `GET /api/requisitos` | sus rutas, una función que dice si un curso existe y otra que, en una sola consulta, dice cuáles de una lista de códigos existen |
| `cuentas` | `usuarios`, `sesiones` | `POST /api/registro`, `POST /api/login`, `POST /api/logout`, `GET /api/me` | sus rutas y una función que obtiene el usuario a partir de la petición |
| `progreso` | `progreso` | `GET /api/progreso`, `PUT /api/progreso/:codigo`, `DELETE /api/progreso/:codigo`, `POST /api/progreso/importar` | sus rutas |
| `shared` | ninguna | ninguna | router, respuestas JSON, cookies, errores de dominio y su traducción a HTTP |

Reglas de frontera:

1. Un módulo usa a otro solo a través de su `index.js`.
2. Un módulo lee y escribe solo sus propias tablas. Las claves foráneas SQL entre módulos están permitidas.
3. Solo `back/src/index.js` crea los módulos, les pasa sus dependencias y junta sus rutas.
4. `progreso` depende de `catalogo` (para saber si un curso existe) y de `cuentas` (para saber quién hace la petición). Ningún otro módulo depende de otro.

### Capas dentro de cada módulo

```
http ──► application ──► domain
  │            ▲
  │            │ implementa los puertos
  └────► infrastructure
```

| Capa | Responsabilidad | Puede usar | Nunca usa |
| --- | --- | --- | --- |
| `domain` | Reglas y validaciones del negocio | su propio `domain`, los errores de `shared` | `env`, `fetch`, `crypto`, `Request`, `Response`, D1 |
| `application` | Casos de uso: orquestan el dominio y los repositorios | su `domain`; recibe repositorios y otros módulos como parámetros | `env`, D1, carpetas internas de otros módulos |
| `infrastructure` | Repositorios D1, hash de contraseñas, verificación de Turnstile | su `domain`, `env.DB`, `crypto.subtle`, `fetch` | `http` |
| `http` | Traducir la petición a parámetros, llamar al caso de uso, devolver JSON | su `application`, `shared/http` | D1 |

### Cómo debe funcionar la raíz de composición del back

1. Recibe la petición y el entorno.
2. Crea `catalogo` con el binding `DB`.
3. Crea `cuentas` con el binding `DB` y el secreto de Turnstile.
4. Crea `progreso` con el binding `DB`, el módulo `catalogo` y el módulo `cuentas`.
5. Si la ruta no empieza con `/api/`, responde 404 JSON.
6. Si empieza con `/api/`, entrega la petición al router con las rutas de los tres módulos.

En el Sprint 1 solo existe `catalogo`; `cuentas` y `progreso` se agregan en el Sprint 3.

### Recorrido de una petición de ejemplo

Caso: guardar el curso IS-281 como aprobado.

| Paso | Capa | Qué ocurre | Si falla |
| --- | --- | --- | --- |
| 1 | front | El Worker del front reenvía la petición al back | |
| 2 | `progreso/http` | Lee el código de la URL y el estado del cuerpo | 400 si el cuerpo no es JSON |
| 3 | `cuentas` (API pública) | Obtiene el usuario desde la cookie | 401 |
| 4 | `progreso/domain` | Valida que el estado sea aprobado o desaprobado | 400 |
| 5 | `catalogo` (API pública) | Confirma que el curso existe | 404 |
| 6 | `progreso/infrastructure` | Inserta o actualiza la fila en D1 | 500 |
| 7 | `progreso/http` | Responde 200 con el estado guardado | |

Los casos de uso lanzan errores de dominio. Nunca construyen respuestas HTTP.

### Errores de dominio y su código HTTP

| Error | HTTP | Cuándo |
| --- | --- | --- |
| Validación | 400 | Datos de entrada inválidos |
| No autenticado | 401 | Sin sesión o sesión vencida |
| No encontrado | 404 | Curso o ruta inexistente |
| Método no permitido | 405 | Método no admitido en una ruta existente; incluye la cabecera `Allow` |
| Conflicto | 409 | Correo ya registrado |
| Bloqueado | 429 | Cuenta bloqueada por intentos fallidos |
| Cualquier otro | 500 | Mensaje genérico al cliente; el detalle solo en los logs |

## 4. Front

### Worker del front

Comportamiento completo, sin nada más:

- Si la ruta empieza con `/api/`, reenvía la petición intacta al back mediante el binding de servicio `API`.
- En cualquier otro caso, entrega el archivo estático mediante el binding `ASSETS`.

### Capas de la aplicación del navegador

| Capa | Carpeta | Responsabilidad | Puede usar | Nunca usa |
| --- | --- | --- | --- | --- |
| Dominio | `public/js/dominio/` | Reglas de la malla (ver `docs/02-DOMINIO-MALLA.md`) | nada | DOM, `fetch`, `localStorage` |
| Aplicación | `public/js/aplicacion/` | Casos de uso de pantalla | dominio; repositorios recibidos por parámetro | DOM, `fetch` directo |
| Infraestructura | `public/js/infraestructura/` | Llamadas a `/api`, adaptadores de progreso | dominio | UI |
| UI | `public/js/ui/` | DOM, eventos, líneas SVG | aplicación | `fetch` o `localStorage` directo |
| Raíz | `public/js/main.js` | Consulta la sesión y elige el adaptador de progreso | todo | |

Los dos adaptadores de progreso (invitado con localStorage y cuenta con API) ofrecen las mismas tres operaciones: listar, guardar un estado y quitar un estado. Las vistas no deben saber cuál se está usando. El invitado guarda su avance en `localStorage` bajo la clave `malla-sistemas:progreso-invitado`, como JSON `{ codigo: estado }`; si el navegador no permite usarlo, el avance vive solo en memoria. La casilla "Idioma inglés acreditado" de Mi avance se guarda igual, en `malla-sistemas:ingles-acreditado` (`infraestructura/ingles-local.js`), con o sin sesión (P09). La marca "Ahora no" de la subida del avance del invitado (HU20) vive en `sessionStorage` bajo `malla-sistemas:subida-pospuesta` (`infraestructura/subida-pospuesta.js`): la pregunta no vuelve en esa pestaña.

## 5. Configuración

No hay `wrangler.jsonc`. La configuración de cada Worker viaja como `metadata` cuando se sube por MCP (sección 6).

### Worker de back

| Dato | Valor |
| --- | --- |
| Nombre | `malla-api-e07` |
| Módulo principal (`main_module`) | `src/index.js` |
| `compatibility_date` | La fecha del primer despliegue (AAAA-MM-DD). La misma en los dos Workers, anotada en `docs/PROGRESO.md` |
| Bindings | `{ type: "d1", name: "DB", id: <UUID real de malla-sistemas-e07> }` (nunca inventado) |
| Conservar en cada despliegue | `keep_bindings: ["secret_text"]`, para no perder `TURNSTILE_SECRET` |
| URL pública | Desactivada: subdominio `workers.dev` y vistas previas en `false` |

### Worker de front

| Dato | Valor |
| --- | --- |
| Nombre | `malla-front-e07` |
| Módulo principal (`main_module`) | `src/index.js` |
| `compatibility_date` | La misma que el back |
| Bindings | `{ type: "assets", name: "ASSETS" }` y `{ type: "service", name: "API", service: "malla-api-e07" }` |
| Assets | El contenido de `front/public/`, con `run_worker_first: ["/api/*"]` |
| URL pública | Activa en `workers.dev` |
| D1 | Ninguno. Nunca agregues D1 al front. |

### Scripts de npm

Todos los `package.json` usan `"type": "module"`. No hay dependencias.

| Dónde | Script | Qué debe hacer |
| --- | --- | --- |
| raíz | `test` | Ejecutar las pruebas del back y luego las del front |
| back | `test` | `node --test "test/**/*.test.js"` (en Node 22 o superior no basta con pasar la carpeta) |
| front | `test` | `node --test "test/**/*.test.js"` |

### Secretos

| Secreto | Dónde vive | Cómo se configura |
| --- | --- | --- |
| Clave secreta de Turnstile | Solo en el back, como secreto `TURNSTILE_SECRET` | Procedimiento T (sección 6) |
| Clave de sitio de Turnstile | En `front/public/acceso.html` | Es pública; la devuelve el procedimiento T |

## 6. Operaciones por MCP

Todo lo que toca Cloudflare usa el servidor MCP `cloudflare`:
- `search` encuentra el endpoint en la especificación de la API.
- `execute` lo llama.
- `d1_studio` lee D1.

Para subir código o assets, lee los archivos locales e incluye su contenido como texto dentro del código de `execute`. Si una llamada queda demasiado grande, divídela (por ejemplo, un grupo de assets por llamada). Nunca devuelvas un secreto en el resultado de una llamada.

### Escrituras permitidas sin preguntar

| Operación | Qué escribe |
| --- | --- |
| Crear la base | `malla-sistemas-e07`, solo si no existe |
| Procedimiento M | Tablas e índices con `IF NOT EXISTS`, inserciones con `INSERT OR IGNORE`, registro de migraciones |
| Procedimientos B y F | Versiones nuevas de `malla-api-e07` y `malla-front-e07`, y su subdominio |
| Procedimiento T | Un widget de Turnstile y el secreto `TURNSTILE_SECRET` del back |
| Pruebas de la API | Cuentas y progreso de prueba creados a través de la URL pública (correos que empiezan con `prueba-`) |

Cualquier otra escritura requiere permiso explícito del usuario. Eso incluye borrar Workers, bases o widgets; DROP, DELETE o UPDATE sobre datos existentes; y tocar otros recursos de la cuenta.

### Procedimiento M: migraciones y seed

1. Crea, si no existe, la tabla de control `d1_migrations` (`id` entero autoincremental, `name` texto único, `applied_at` fecha ISO 8601). Es la misma que usa Wrangler.
2. Lee los nombres ya registrados.
3. Para cada archivo de `back/migrations/`, en orden y sin registrar: ejecútalo con el endpoint de consulta de D1 (acepta varias sentencias separadas por `;`) y, si no falla, registra su nombre.
4. Ejecuta `back/seed/plan_2018.sql`.
5. Verifica con `d1_studio` los conteos de `docs/03-DATOS.md` sección 7.

### Procedimiento B: desplegar el back

1. `npm test` debe pasar.
2. Sube el Worker `malla-api-e07` con el endpoint "Upload Worker" (multipart). Envía una parte `metadata` con los datos de la sección 5 y una parte por cada archivo de `back/src/`. Cada parte lleva como nombre su ruta relativa (por ejemplo `src/shared/http/router.js`) y el tipo `application/javascript+module`.
3. Desactiva su subdominio con `enabled: false` y `previews_enabled: false`.
4. Verifica que el subdominio figure desactivado y que la lista de secretos tenga los nombres esperados (solo nombres).

### Procedimiento F: desplegar el front

1. Siempre después de B.
2. Arma el manifiesto de `front/public/`. Por cada archivo: su ruta con `/` inicial, `size` en bytes y `hash` igual a los primeros 32 caracteres hexadecimales del SHA-256 de su contenido.
3. Abre una sesión de subida de assets para `malla-front-e07`. La respuesta trae un JWT y los grupos de archivos que faltan.
4. Sube cada grupo con ese JWT: contenido en base64, con su tipo de contenido. La última subida devuelve el JWT de finalización. Si no falta ningún archivo, usa el JWT de la sesión.
5. Sube el Worker `malla-front-e07` con `src/index.js` y la metadata de la sección 5, incluida `assets: { jwt, config: { run_worker_first: ["/api/*"] } }`.
6. Activa su subdominio `workers.dev` y anota la URL en `docs/PROGRESO.md`.
7. Verifica con `curl -i <url>/api/cursos` y `curl -I <url>/`.

Referencia de Cloudflare: "Direct upload" de static assets en la documentación de Workers.

### Procedimiento T: Turnstile

1. En una sola llamada `execute`: crea el widget (modo `managed`, dominio `malla-front-e07.<subdominio>.workers.dev`), guarda su clave secreta en el back como secreto `TURNSTILE_SECRET` y devuelve solo la clave de sitio.
2. Pon la clave de sitio en `front/public/acceso.html` y anótala en `docs/PROGRESO.md`.
