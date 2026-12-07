# AGENTS.md: front (malla-front-e07)

Estas reglas se suman a las del `AGENTS.md` de la raíz. Reglas de negocio exactas en `docs/02-DOMINIO-MALLA.md`.

## Qué es este Worker

- `src/index.js`: reenvía `/api/*` al back con `env.API.fetch(request)` y deja el resto a `env.ASSETS`. **No se modifica salvo para corregir un error.** No lleva reglas de negocio.
- `public/`: HTML y CSS exportados de Google Stitch, más la aplicación del navegador en `public/js/`.
- Se despliega por MCP con el procedimiento F de `docs/01-ARQUITECTURA.md` sección 6, siempre después del back.

## Capas de `public/js/`

| Capa | Carpeta | Puede importar | NUNCA importa |
| --- | --- | --- | --- |
| Dominio | `dominio/` | nada | DOM, `fetch`, `localStorage`, `window` |
| Aplicación | `aplicacion/` | `dominio/`; recibe repositorios por parámetro | DOM, `fetch` directo |
| Infraestructura | `infraestructura/` | `dominio/` | `ui/` |
| UI | `ui/` | `aplicacion/`, `dominio/` (solo tipos y constantes) | `fetch` directo, `localStorage` directo |
| Raíz | `main.js` | todo | n/a |

- Las funciones de `dominio/` son puras: reciben datos, devuelven datos, no lanzan errores por reglas de negocio (devuelven `motivos`).
- `infraestructura/progreso-local.js` y `infraestructura/progreso-remoto.js` exponen la misma interfaz: `listar()`, `guardar(codigo, estado)`, `quitar(codigo)`. `main.js` elige cuál usar según `GET /api/me`.
- Todo `fetch` usa rutas relativas (`/api/cursos`), nunca la URL del back.
- Excepción: `infraestructura/pintado-inicial.js` es un script clásico (no módulo) que se carga en `<head>` antes de Tailwind. Prepara `<html>` antes del primer pintado: tema (clase `dark`, `data-tema-pref`) y sesión recordada (`data-sesion`, `--sesion-nombre`). Es el único que no es módulo.

## Interacción con la malla

- Clic en una tarjeta: la selecciona, resalta su cadena (antes y después) y abre el detalle. Cerrar el detalle quita la selección.
- El estado se cambia con un selector propio dentro de la tarjeta. Usar el selector no selecciona la tarjeta ni abre el detalle.
- Un curso bloqueado (prerrequisitos o mínimo de créditos sin cumplir) tiene el selector deshabilitado y muestra sus motivos (regla R13).
- Si sacar un curso de `aprobado` deja a otros sin sus requisitos, se avisa y esos cursos pasan a pendiente (regla R14).
- El verde de "Se habilita" aparece al aprobar un curso y dura hasta hacer clic en otro curso o en "Limpiar".
- El rojo de "Bloqueado por X" se ve mientras X esté desaprobado y desaparece cuando X se marca como aprobado.

## Trabajo con el HTML de Stitch

- La exportación original está en `stitch/` y no se modifica. Copia a `front/public/` lo que uses y adáptalo allí.
- Al empezar, haz un inventario de `stitch/` (pantallas, archivos, recursos externos como Tailwind por CDN o fuentes) y pregunta al usuario qué pantalla corresponde a cada página (`index.html`, `acceso.html`, `avance.html`, `planificador.html`). Tailwind se mantiene por CDN (decidido el 2026-12-07): saca su configuración, hoy repetida en cada página, a `public/js/tailwind-config.js` y cárgala en cada página después del script del CDN.
- Correspondencia ya decidida: `stitch/malla_curricular` → `index.html`; las variantes `malla_detalle_abierto`, `malla_aviso_al_desmarcar`, `malla_consecuencia_al_desaprobar`, `malla_estados_de_la_p_gina` y `malla_subir_avance` se integran en `index.html` como elementos ocultos (panel, diálogos, aviso y estados de carga, error y sin resultados); `acceso` → `acceso.html`; `planificador_de_matr_cula` → `planificador.html`; `mi_avance` → `avance.html`. `malla_curricular_epis_design_system.md` describe los colores, tipografías y espaciados.
- Al adaptar el export (decidido con el usuario el 2026-12-06):
  - Borra los datos que trae el JavaScript de Stitch (`COURSES`, `PREREQS`, `COLS`, créditos por semestre): son de ejemplo y algunos prerrequisitos son inventados. Todo sale de `GET /api/cursos`. Puedes reutilizar sus funciones de dibujo (tarjetas, líneas SVG, filtros) moviéndolas a `ui/`.
  - El selector de estado usa los textos completos "Pendiente", "Aprobado" y "Desaprobado" (o los abreviados con `aria-label` completo).
  - Los enlaces de navegación apuntan a `index.html`, `planificador.html` y `avance.html`; el botón "Iniciar sesión" lleva a `acceso.html`.
  - Los créditos de cada semestre se calculan con los datos de la API: cursos no electivos más un solo electivo (P16).
  - Quita el filtro, la leyenda y el color de "Extracurricular": el plan vigente no tiene cursos extracurriculares.
  - "Camino abierto" no se pinta desde el Sprint 4: solo el siguiente curso inmediato se ve "Se habilita". La búsqueda ignora mayúsculas y tildes, y los filtros ocultan (no atenúan) los cursos que no coinciden. Cambia `min-h-[1024px]` por `min-h-screen`.
- Conserva la estructura y clases que exporta Stitch. Agrega atributos `data-*` para enganchar el JavaScript (por ejemplo `data-curso="IS-281"`).
- Reemplaza los datos de ejemplo de Stitch por plantillas vacías que llena `ui/`.
- Cada pantalla debe tener estados de carga, vacío y error.
- Usa `<label>` en todo control y textos de estado legibles por lector de pantalla.

## Barra superior estable

La barra superior pinta en su forma final desde el primer cuadro: nada en ella aparece ni cambia de ancho mientras carga la página.
- Todo lo que muestra viene escrito en el HTML: título, navegación, contador, los dos bloques de sesión y el selector de tema. El JavaScript no crea elementos de la barra.
- Sesión recordada: `infraestructura/sesion-local.js` guarda en `localStorage`, clave `malla-sistemas:sesion`, solo el nombre visible (`{"nombre": "…"}`); sin sesión borra la clave. Nunca guarda el correo ni el token.
  - Se actualiza cada vez que responde `GET /api/me` (`ui/sesion.js`), al iniciar sesión o crear la cuenta (`acceso-main.js`) y al cerrar sesión.
  - `pintado-inicial.js` lo pasa a `<html data-sesion>` y `--sesion-nombre`, y `css/tema.css` muestra el bloque que corresponde hasta que `ui/sesion.js` quita `hidden`.
- El contador de créditos reserva el ancho de 3 dígitos (`min-w-[159px]`, medido con la fuente de la etiqueta).
- `html { scrollbar-gutter: stable; }` reserva el canal de la barra de desplazamiento.
- Si agregas algo a la barra, escríbelo en el HTML de las 4 páginas con su tamaño final; no lo insertes desde un módulo.

## Tema claro y oscuro

- La preferencia es "Claro", "Oscuro" o "Sistema" (por defecto), y se elige con el selector de la barra superior (`ui/tema.js`).
- El selector viene escrito en el HTML de las 4 páginas; `ui/tema.js` solo lo conecta. La opción activa la pinta `css/tema.css` según `<html data-tema-pref>`, no clases de Tailwind.
- Se guarda en `localStorage` con la clave `malla-sistemas:tema` mediante `infraestructura/tema-local.js`. No va al back.
- El tema oscuro es la clase `dark` en `<html>`.
- Cada color semántico de `js/tailwind-config.js` lee una variable de `css/tema.css`. El archivo define cada color dos veces: el valor claro en `:root` y el oscuro en `html.dark`.
- Los nombres `light-*` son históricos: hoy son el color del tema activo.
- Reglas para los colores:
  - No se usan variantes `dark:` ni colores fijos (`#hex`, `bg-white`, `gray-*`) en HTML ni en `ui/`.
  - Un color nuevo se agrega como token en ambos bloques de `tema.css`.
  - `test/tema-tokens.test.js` comprueba que cada token exista y que los pares de texto y fondo cumplan contraste AA en ambos temas.
- Las líneas de `ui/lineas-svg.js` usan las variables `--linea-*` de `tema.css`.

## Colores de estado

| Situación | Estilo de tarjeta | Línea (claro) | Tema oscuro (tarjeta / línea) | Ícono y texto |
| --- | --- | --- | --- | --- |
| Aprobado (fijo hasta cambiar su estado) | verde claro | verde continua `#16A34A`, grosor 3, en todas las que salen de él | fondo verde muy oscuro, borde `#4ADE80` / `#22C55E` | check_circle, "Aprobado" |
| Se habilita al aprobar (pasajero, solo el siguiente curso inmediato) | verde intenso | verde continua gruesa `#22C55E`, grosor 4 | fondo esmeralda oscuro, borde `#34D399` / `#4ADE80`, grosor 4 | candado abierto, "Se habilita" |
| Bloqueado por desaprobado | rojo | roja discontinua `#B91C1C` | fondo rojo oscuro, borde `#F87171` / `#F87171` discontinua | candado cerrado, "Bloqueado por <código>" |
| Desaprobado | borde rojo | ninguna | borde `#F87171` | "Volver a llevar" |
| No se puede marcar (requisitos sin cumplir) | gris atenuado, selector deshabilitado | ninguna | gris oscuro atenuado | candado cerrado y sus motivos ("Falta IS-281") |
| Electivo opcional (ya hay 3 electivos aprobados, R7) | sin cambio | sin cambio | sin cambio | ícono info, "Opcional" |
| Normal / cadena del seleccionado | n/a | gris `#94A3B8` / azul `#0037B0` | `#8E90A0` / `#B7C4FF` | n/a |

Nunca uses solo el color para comunicar el estado.

## Pruebas

- `node --test "test/**/*.test.js"` desde `front/` (en Node 22 o superior, pasar solo la carpeta falla). Prueba `dominio/` con los casos de `docs/02-DOMINIO-MALLA.md`.
- La UI la revisa el usuario en el navegador. Dile exactamente qué hacer y qué debe ver.
