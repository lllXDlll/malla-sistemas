# Malla Curricular Interactiva: Ingeniería de Sistemas

Aplicación web para estudiantes de Ingeniería de Sistemas (Plan 2018 reajustado). El estudiante puede:

- Ver la malla de 62 cursos por semestre y la cadena de prerrequisitos de cada uno.
- Marcar cursos como aprobados o desaprobados.
- Ver en verde lo que se habilita al aprobar y en rojo lo que se bloquea al desaprobar.
- Planificar la carga del siguiente semestre, con el límite de créditos y la regla de un electivo por semestre.
- Seguir su avance hacia el grado.
- Usar la aplicación como invitado (el avance queda en el navegador) o crear una cuenta para guardarlo en la nube.

Demo desplegada: <https://malla-front-e07.jorsh-salvatierra-27.workers.dev>

## Tecnologías

| Área | Tecnología |
| --- | --- |
| Ejecución | [Cloudflare Workers](https://developers.cloudflare.com/workers/): 2 Workers unidos por Service Binding |
| Base de datos | [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite) |
| Archivos estáticos | Workers Static Assets |
| Protección del registro | [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) |
| Lenguaje | JavaScript con módulos ES, sin framework, sin bundler y sin TypeScript |
| Interfaz | HTML generado con Google Stitch, Tailwind CSS (CDN), Material Symbols, líneas de prerrequisitos en SVG, modo claro y oscuro |
| Seguridad | Contraseñas con PBKDF2-SHA256 y sal por usuario; sesiones guardadas como hash SHA-256 del token, en una cookie `HttpOnly`, `Secure` y `SameSite=Lax` |
| Pruebas | `node --test` (Node.js 22 o superior), sin dependencias npm: 112 pruebas en el back y 256 en el front |
| Repositorio | Monorepo con npm workspaces (`back/` y `front/`) |
| Metodología | Especificaciones con [OpenSpec](https://github.com/Fission-AI/OpenSpec) (carpeta `openspec/`) y Scrum en 5 sprints (`docs/06-SPRINTS.md`) |

El proyecto no tiene ninguna dependencia npm.

## Arquitectura de alto nivel

```
Navegador
   │  https://malla-front-e07.<cuenta>.workers.dev
   ▼
malla-front-e07  (Worker público)
   ├─ /, /acceso.html, /js/*, /css/*  -> Static Assets (no ejecuta código)
   └─ /api/*                          -> reenvío al back por Service Binding
                                            │ red interna de Cloudflare
                                            ▼
                                   malla-api-e07  (Worker sin URL pública)
                                   módulos: catalogo · cuentas · progreso · shared
                                            │ binding DB
                                            ▼
                                   D1 malla-sistemas-e07
```

Decisiones principales:

- **El front reenvía `/api/*` al back.** `workers.dev` está en la Public Suffix List. Si el navegador llamara al back directamente, la cookie de sesión sería de terceros y los navegadores la bloquearían. Con el reenvío, la página y la API comparten origen, no hace falta CORS y el back no queda expuesto a Internet.
- **Solo el back tiene acceso a D1.** El front no tiene binding de base de datos.
- **Las reglas de la malla se calculan en el navegador.** Elegibilidad, caminos, consecuencias, carga y avance son funciones puras del dominio del front. El back solo entrega el catálogo y guarda cuentas y progreso.
- **Dos modos de progreso con la misma interfaz.** El invitado guarda en `localStorage` y la cuenta guarda en la API. Las vistas no saben cuál de los dos se usa.

## Arquitectura de bajo nivel

### Back (`back/`): monolito modular con Clean Architecture

| Módulo | Tablas propias | Rutas |
| --- | --- | --- |
| `catalogo` | `cursos`, `prerrequisitos`, `requisitos_grado` | `GET /api/cursos`, `GET /api/cursos/:codigo`, `GET /api/requisitos` |
| `cuentas` | `usuarios`, `sesiones` | `POST /api/registro`, `POST /api/login`, `POST /api/logout`, `GET /api/me` |
| `progreso` | `progreso` | `GET /api/progreso`, `PUT /api/progreso/:codigo`, `DELETE /api/progreso/:codigo`, `POST /api/progreso/importar` |
| `shared` | ninguna | router, respuestas JSON, cookies, errores de dominio y su traducción a HTTP |

Cada módulo tiene cuatro capas:

```
http ──► application ──► domain
  │            ▲
  │            │ implementa los puertos
  └────► infrastructure (repositorios D1, PBKDF2, Turnstile)
```

Reglas de frontera:

1. Un módulo usa a otro solo a través de su `index.js`.
2. Cada módulo lee y escribe solo sus propias tablas.
3. `progreso` depende de `catalogo`, para saber si un curso existe, y de `cuentas`, para saber quién hace la petición.
4. Solo `back/src/index.js`, la raíz de composición, crea los módulos y junta sus rutas.

Los casos de uso lanzan errores de dominio y `shared/http/mapear-error.js` los traduce a 400, 401, 404, 405, 409, 429 o 500.

### Front (`front/`)

- `front/src/index.js` es el Worker. Solo reenvía `/api/*` al back y entrega el resto como archivos estáticos.
- La aplicación del navegador vive en `front/public/js/`, en capas:

| Capa | Carpeta | Responsabilidad |
| --- | --- | --- |
| Dominio | `dominio/` | Reglas puras de la malla: elegibilidad, caminos, coherencia, carga, avance hacia el grado, búsqueda, respaldo |
| Aplicación | `aplicacion/` | Casos de uso de pantalla: marcar estado, simular desaprobado, armar carga, importar y subir avance |
| Infraestructura | `infraestructura/` | Cliente de la API, adaptadores de progreso (local y remoto), sesión, tema, Turnstile |
| UI | `ui/` | DOM, eventos, panel de detalle, líneas SVG, planificador |
| Raíz | `main.js`, `acceso-main.js`, `avance-main.js`, `planificador-main.js` | Una raíz de composición por página |

Páginas: `index.html` (malla), `acceso.html` (registro e inicio de sesión), `avance.html` (Mi avance) y `planificador.html` (matrícula).

### Estructura del repositorio

```
malla-sistemas/
├── AGENTS.md           reglas para el agente de IA que desarrolló el proyecto
├── back/               Worker de la API: src/, migrations/, seed/, test/
├── front/              Worker del front: src/index.js, public/, test/
├── docs/               arquitectura, dominio, datos, API, historias, sprints y progreso
├── openspec/           especificaciones vigentes y cambios archivados (SDD)
└── stitch/             exportación original de Google Stitch (no se modifica)
```

## Documentación

| Documento | Contenido |
| --- | --- |
| `docs/01-ARQUITECTURA.md` | Capas, fronteras, configuración de los Workers y procedimientos de despliegue |
| `docs/02-DOMINIO-MALLA.md` | Reglas de la malla (R1 en adelante) y casos de prueba |
| `docs/03-DATOS.md` | Esquema de tablas, los 62 cursos y sus 33 prerrequisitos |
| `docs/04-API.md` | Contrato de cada endpoint |
| `docs/05-HISTORIAS.md` y `docs/06-SPRINTS.md` | Historias de usuario y plan de sprints |
| `docs/PROGRESO.md` | Estado de cada historia con su evidencia |
| `openspec/specs/` | 18 especificaciones vigentes, con requisitos y escenarios |
| `openspec/changes/archive/` | Cada cambio con su propuesta, diseño, especificaciones del cambio y tareas |

## Desarrollo guiado por especificaciones (OpenSpec)

Cada funcionalidad siguió el mismo ciclo:

1. **Propuesta.** Se crea `openspec/changes/<cambio>/` con `proposal.md` (qué y por qué), `design.md` (cómo), los cambios a las especificaciones (`specs/<capacidad>/spec.md`, con requisitos agregados o modificados y escenarios WHEN/THEN) y `tasks.md`.
2. **Implementación.** Primero se escriben las pruebas que salen de los escenarios, luego el código, y se marcan las tareas.
3. **Archivo.** Los cambios a las especificaciones se integran en `openspec/specs/` y la carpeta del cambio pasa a `openspec/changes/archive/AAAA-MM-DD-<cambio>/`.

Para ver la evolución del proyecto, recorre `openspec/changes/archive/` en orden de fecha: los sprints 1 a 5 y después las mejoras (modo oscuro, barra superior estable, líneas de la cadena seleccionada y panel de detalle colapsable).

## Guía para reutilizar el repositorio

### 1. Requisitos

- Node.js 22 o superior.
- Una cuenta de Cloudflare (el plan gratuito alcanza).
- Para desplegar, [Wrangler](https://developers.cloudflare.com/workers/wrangler/) o la API de Cloudflare. Este repositorio se desplegó con el servidor MCP de Cloudflare y por eso no trae archivos `wrangler.jsonc` (ver `docs/01-ARQUITECTURA.md` sección 6). Abajo hay una configuración equivalente para Wrangler.

### 2. Clonar y probar

```bash
git clone https://github.com/lllXDlll/malla-sistemas.git
cd malla-sistemas
npm test          # pruebas del back y luego las del front
```

No hace falta `npm install`, porque no hay dependencias.

### 3. Crear la base de datos

```bash
npx wrangler d1 create malla-sistemas-e07
```

Anota el `database_id` que devuelve.

### 4. Configurar los Workers con Wrangler

`back/wrangler.jsonc`:

```jsonc
{
  "name": "malla-api-e07",
  "main": "src/index.js",
  "compatibility_date": "2026-12-06",
  "workers_dev": false,
  "preview_urls": false,
  "d1_databases": [
    { "binding": "DB", "database_name": "malla-sistemas-e07", "database_id": "<tu-database-id>", "migrations_dir": "migrations" }
  ]
}
```

`front/wrangler.jsonc`:

```jsonc
{
  "name": "malla-front-e07",
  "main": "src/index.js",
  "compatibility_date": "2026-12-06",
  "assets": { "directory": "public", "binding": "ASSETS", "run_worker_first": ["/api/*"] },
  "services": [{ "binding": "API", "service": "malla-api-e07" }]
}
```

### 5. Migrar, cargar los datos y desplegar

```bash
cd back
npx wrangler d1 migrations apply malla-sistemas-e07 --remote
npx wrangler d1 execute malla-sistemas-e07 --remote --file seed/plan_2018.sql
npx wrangler secret put TURNSTILE_SECRET   # clave secreta de tu widget de Turnstile
npx wrangler deploy

cd ../front
npx wrangler deploy                         # siempre después del back
```

Para trabajar en local, quita `--remote` en los comandos de D1 y usa `npx wrangler dev` en cada carpeta.

Después del seed, la base debe tener 62 cursos, 33 prerrequisitos y 3 requisitos de grado (`docs/03-DATOS.md` sección 7).

### 6. Turnstile

1. Crea un widget en el panel de Cloudflare para el dominio de tu front.
2. Guarda la clave secreta en el back como `TURNSTILE_SECRET`, como en el paso anterior.
3. Pon la clave de sitio, que es pública, en `front/public/acceso.html`.

Para pruebas, Cloudflare ofrece [claves de prueba](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) que siempre aprueban.

### 7. Adaptarlo a otro plan de estudios

- **Datos:** reemplaza `back/seed/plan_2018.sql` con tus cursos, prerrequisitos y requisitos de grado. El esquema está en `back/migrations/` y en `docs/03-DATOS.md`.
- **Reglas:** si tu plan tiene reglas distintas (créditos máximos, electivos, créditos mínimos), ajusta `front/public/js/dominio/` y sus pruebas en `front/test/dominio/`. Las reglas están descritas en `docs/02-DOMINIO-MALLA.md`.
- **Nombres:** el sufijo `e07` de los Workers y de la base es un ejemplo. Cámbialo en todos los nombres si lo despliegas en otra cuenta.
- **Interfaz:** el front no incrusta datos de cursos; todo viene de `GET /api/cursos`, así que la malla se dibuja sola con los datos nuevos.

### 8. Reglas a respetar si contribuyes

- No agregues reglas de negocio a `front/src/index.js`: solo reenvía.
- No des acceso a D1 al front ni una URL pública al back.
- No guardes secretos, tokens ni contraseñas en el repositorio.
- Escribe las pruebas antes del código y ejecuta `npm test` antes de desplegar.
- Para un cambio nuevo, crea su propuesta en `openspec/changes/` y archívala al terminar.

`AGENTS.md`, `back/AGENTS.md` y `front/AGENTS.md` tienen las reglas completas.
