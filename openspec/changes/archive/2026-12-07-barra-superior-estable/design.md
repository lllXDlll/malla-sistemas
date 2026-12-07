# Diseño: barra superior estable

## Context

- **Estructura de la barra:**
  - Va dentro de `<header>` como `div.flex.flex-wrap.items-center.justify-between` con tres grupos: título, `<nav>` y un grupo derecho.
  - En `index.html`, `planificador.html` y `avance.html`, el grupo derecho contiene, en orden:
    - El contador "Créditos aprobados: N".
    - El enlace `[data-sesion-invitado]`, que empieza con `hidden`.
    - El bloque `[data-sesion-usuario]`, que empieza con `hidden`.
    - El contenedor vacío `[data-selector-tema]`.
  - En `acceso.html`, el grupo derecho es solo `[data-selector-tema]`.
- **Orden de carga:**
  - `js/infraestructura/tema-inicial.js` es un script clásico en `<head>`, antes de Tailwind. Aplica la clase `dark`, pero no puede tocar el `<body>`, que todavía no existe.
  - Los módulos (`*-main.js`) corren después del análisis del documento:
    1. ≈ 300 ms después del primer pintado: `montarSelectorTema` crea los 3 botones.
    2. Después: `GET /api/me` resuelve y `crearBarraSesion().mostrar()` quita `hidden` a uno de los dos bloques de sesión.
  - Cada aparición cambia el ancho del grupo derecho, y `justify-between` reparte de nuevo el espacio: la `<nav>` se mueve.
- **Contador y barra de desplazamiento:**
  - El contador lo escriben `ui/malla.js`, `ui/planificador.js` y `ui/avance.js` como texto completo (`Créditos aprobados: ${n}`).
  - La barra de desplazamiento aparece cuando la malla supera el alto de la ventana y resta 15 px al ancho útil.
- **Restricciones de `front/AGENTS.md`:**
  - `ui/` no usa `localStorage` directamente.
  - No se usan colores fijos, solo tokens de `tema.css`.
  - Se conservan la estructura y las clases de Stitch.
  - `tema-inicial.js` es el único script clásico.

## Goals / Non-Goals

**Goals:**
- Que la barra pinte en su forma final en el primer cuadro, en las 4 páginas y en cada cambio de página.
- Que el usuario con sesión vea su nombre desde el primer cuadro, y el invitado vea "Iniciar sesión".
- No agregar peticiones de red ni scripts que bloqueen el pintado.

**Non-Goals:**
- El corrimiento del título en la primera visita, cuando la fuente Inter reemplaza a la del sistema (`display=swap`). Desde la segunda visita la fuente sale de la caché.
- Caché de archivos o de la API.
- Rediseñar la barra o cambiar su disposición.
- La estabilidad del contenido debajo de la barra: malla, planificador y avance.

## Decisions

### D1. Selector de tema escrito en el HTML; la opción activa la pinta el CSS

- **HTML:** en las 4 páginas, `[data-selector-tema]` contiene el mismo marcado que hoy genera `ui/tema.js`:
  - Un `div[role=group][aria-label=Tema]` con 3 `button[data-tema]`.
  - Cada botón lleva su ícono, su texto y las clases de estado inactivo.
- **Script inicial:** además de la clase `dark`, escribe en `<html>` el atributo `data-tema-pref="claro|oscuro|sistema"`.
- **`tema.css`:** pinta la opción activa con colores por token. Esta regla es la única fuente del aspecto activo, antes y después de cargar los módulos:

  ```css
  html[data-tema-pref="claro"] [data-selector-tema] [data-tema="claro"],
  html[data-tema-pref="oscuro"] [data-selector-tema] [data-tema="oscuro"],
  html[data-tema-pref="sistema"] [data-selector-tema] [data-tema="sistema"] {
    background-color: rgb(var(--c-surface-container-lowest));
    color: rgb(var(--c-primary));
  }
  ```

- **`ui/tema.js`:**
  - `montarSelectorTema` usa los botones que encuentra en el contenedor y solo los crea si no hay ninguno. Así las pruebas y cualquier página sin marcado siguen funcionando.
  - Deja de alternar las clases ACTIVA e INACTIVA.
  - Mantiene `aria-pressed`, actualiza `data-tema-pref` en `<html>` y sigue emitiendo `tema-cambiado`.
- **Por qué:** los botones miden lo mismo activos o inactivos, porque solo cambia el color. Con el marcado en el HTML, el ancho es el final desde el primer cuadro.
- **Alternativa descartada:** reservar un ancho fijo con un contenedor vacío. Deja un hueco visible, y el ancho depende de la fuente y de `sm:inline`.

### D2. Estado de sesión recordado

- **Almacenamiento:**
  - Nuevo `js/infraestructura/sesion-local.js`, con `crearSesionLocal({ almacen })` que devuelve `{ leer(), guardar(usuario | null) }`.
  - Clave `malla-sistemas:sesion`. Con sesión guarda `{"nombre":"Ana"}`. Sin sesión borra la clave.
  - Nunca guarda el correo ni el token.
  - Si el almacenamiento falla, no hace nada: la barra se comporta como hoy.
- **Script inicial:** lee la misma clave y escribe en `<html>`:
  - `data-sesion="usuario|invitado"`.
  - Con sesión, la propiedad `--sesion-nombre`, con el nombre como cadena CSS. Las comillas y las barras invertidas se escapan y los saltos de línea se reemplazan.
- **`tema.css`:** muestra el bloque que corresponde antes de que el JavaScript quite `hidden`:

  ```css
  html[data-sesion="invitado"] [data-sesion-invitado][hidden],
  html[data-sesion="usuario"] [data-sesion-usuario][hidden] { display: inline-flex !important; }
  [data-sesion-nombre]:empty::before { content: var(--sesion-nombre, ""); }
  ```

  - La regla le gana a `[hidden] { display: none !important }` de cada página por especificidad, porque las dos usan `!important`.
  - Cuando `ui/sesion.js` escribe el nombre, `:empty` deja de cumplirse y se ve el texto real.
- **`ui/sesion.js`:** `crearBarraSesion({ …, recuerdo })` recibe el repositorio. En `mostrar(usuario)`:
  - Pone `hidden` como hoy.
  - Actualiza `data-sesion` en `<html>`, para que el CSS no contradiga el estado real.
  - Llama a `recuerdo.guardar(usuario)`.
- **`*-main.js`:**
  - `cerrarSesion` llama a `recuerdo.guardar(null)` antes de recargar, también cuando el cierre falla con 401.
  - `acceso-main.js` llama a `guardar(usuario)` al iniciar sesión o crear la cuenta con éxito, antes de ir a la malla, y también cuando la página detecta una sesión ya iniciada.
- **Sin estado recordado:** se asume invitado y se muestra "Iniciar sesión" desde el primer cuadro.
  - Para la mayoría de las visitas acierta.
  - Si la sesión existía (por ejemplo, otra pestaña inició sesión), hay un solo cambio cuando responde `/api/me`.
- **Alternativas descartadas:**
  - Un hueco de ancho fijo hasta que responda `/api/me`: el usuario eligió recordar el estado.
  - Un script en línea después de `<header>`: agrega una segunda excepción a la regla de módulos y tiene que repetirse en cada página.
  - Un script clásico externo después de `<header>`: bloquea el análisis con una petición más.

### D3. Un solo script inicial: `pintado-inicial.js`

`tema-inicial.js` pasa a llamarse `js/infraestructura/pintado-inicial.js` y aplica el tema y la sesión recordada.

- Sigue siendo el único script clásico, con una sola petición en `<head>`.
- Se actualizan las 4 páginas y `test/infraestructura/tema-inicial.test.js`, que pasa a `pintado-inicial.test.js` y suma casos de sesión.

### D4. Contador de créditos con ancho mínimo

- El `<span id="contador-creditos">` recibe `inline-block` y un `min-w-[…]` igual al ancho de "Créditos aprobados: 888" con la fuente de la etiqueta.
- El valor exacto se mide en Chrome headless al implementar y se escribe en las 3 páginas.
- El JavaScript que escribe el texto no cambia.
- **Alternativa descartada:** separar el número en otro `<span>`. Obliga a tocar 3 módulos de UI y sus pruebas para el mismo resultado.

### D5. Espacio reservado para la barra de desplazamiento

En `tema.css`: `html { scrollbar-gutter: stable; }`.

- Las páginas cortas, como acceso, muestran el canal vacío a la derecha. Es el costo visible de no tener el corrimiento de 15 px.

### D6. Verificación

- **Pruebas unitarias:**
  - `sesion-local` (leer, guardar, borrar, almacenamiento bloqueado).
  - `pintado-inicial` en vm (atributos `data-tema-pref`, `data-sesion` y `--sesion-nombre`, con escape del nombre).
  - `tema.js` (usa los botones existentes, `aria-pressed`, `data-tema-pref`).
  - `sesion.js` (`data-sesion` y `recuerdo.guardar`).
  - Una prueba de marcado que comprueba que las 4 páginas traen el selector con los 3 botones y cargan `pintado-inicial.js`.
- **Chrome headless, con el script `barra-frames.mjs` de la medición:** en `/`, `/planificador.html`, `/avance.html` y `/acceso.html`, como invitado y con una cuenta `prueba-`, a 1400 px y a 768 px.
  - Esperado: una sola línea por página (la barra no cambia desde el primer cuadro).
  - Esperado: ninguna entrada de layout shift cuya fuente esté en la barra.
- **Comparación de colores:** con `cap-colores.mjs` y `comparar.mjs`, la barra se ve igual que antes en claro y oscuro, salvo el canal de la barra de desplazamiento.

## Risks / Trade-offs

- **Nombre recordado en un equipo compartido:**
  - Riesgo: si la sesión vence en el servidor sin cerrar sesión, el nombre se ve un instante en el siguiente cuadro hasta que `/api/me` responde 401 y lo borra.
  - Mitigación: solo se guarda el nombre visible, y cerrar sesión lo borra.
- **Sesión distinta en otra pestaña:**
  - Riesgo: si otra pestaña cerró sesión o entró con otra cuenta, el primer cuadro puede mostrar el estado anterior y cambiar una vez.
  - Mitigación: aceptable. Es el mismo cambio único que hoy, pero solo en ese caso.
- **Nombre con caracteres especiales en CSS:**
  - Riesgo: un nombre que rompa la cadena CSS hace que el navegador ignore `--sesion-nombre`.
  - Mitigación: el script escapa el nombre y una prueba cubre comillas, barra invertida y saltos de línea. Si aun así falla, solo se ve el espacio vacío hasta que el JavaScript escribe el nombre.
- **Especificidad del CSS:**
  - Riesgo: la regla de la opción activa le gana a `hover:` de Tailwind.
  - Mitigación: es lo que se busca, porque la opción activa hoy tampoco tiene hover.
- **Contador de más de 3 dígitos:** no ocurre con la malla actual: el máximo es 217 créditos, o menos si solo se cuentan los cursos de la malla. Si pasara, el contador crece como hoy.
