# Diseño: modo oscuro

## Context

Motivo y alcance: ver proposal.md.

Estado actual del front:

- Las 4 páginas usan Tailwind por CDN con `/js/tailwind-config.js`, que ya declara `darkMode: 'class'`.
- Hay unas 466 clases de color con nombre `light-*` repartidas entre los HTML y los módulos de `ui/`, que arman clases en JavaScript (`acceso.js`, `avance.js`, `detalle.js`, `malla.js`, `planificador.js`).
- La paleta `dark-*` de Stitch existe, pero no hay ninguna variante `dark:` en el código.
- Los colores `type-*` y `status-*` solo existen en claro.
- `ui/lineas-svg.js` fija los colores de línea en hexadecimal.

Restricciones de capas (`front/AGENTS.md`):

- `ui/` no usa `localStorage` directo.
- El almacenamiento va por adaptadores en `infraestructura/`.
- La raíz de composición es `*-main.js`.

## Goals / Non-Goals

**Goals:**

- Cambiar de tema sin reescribir las ~466 clases ni duplicarlas con `dark:`.
- Que el tema claro produzca exactamente los mismos colores que hoy.
- Que no haya destello en la carga y que la preferencia se comparta entre páginas.

**Non-Goals:**

- Rediseñar componentes.
- Cambiar tipografías o espaciados.
- Renombrar las clases `light-*`.
- Guardar la preferencia en la cuenta del usuario (back).
- Personalizar colores más allá de claro u oscuro.

## Decisions

### 1. Colores como variables CSS, no variantes `dark:`

En `tailwind-config.js`, cada color semántico (`light-*`, `type-*`, `status-*`, `on-*`) pasa de un hexadecimal a `rgb(var(--c-<nombre>) / <alpha-value>)`.

Una hoja nueva `/css/tema.css` define:

- `:root { --c-<nombre>: R G B; }` con los valores claros actuales.
- `html.dark { … }` con los valores oscuros.

Las clases del HTML y de `ui/` no cambian.

`<alpha-value>` mantiene funcionando modificadores como `backdrop:bg-light-inverse-surface/40`.

Alternativa descartada: agregar `dark:` a cada clase. Por qué:

- Son ~466 ediciones en HTML y JavaScript.
- Es fácil olvidar una.
- Duplica cada estilo.

El nombre `light-*` queda como nombre histórico del token, aunque ahora sea "del tema". Se documenta en AGENTS.md.

### 2. Valores oscuros

Superficies, textos y bordes:

- Toman el par `dark-*` de Stitch: `light-surface` → `#11131B`, `light-on-surface` → `#E2E1ED`, `light-primary` → `#B7C4FF`, `light-outline-variant` → `#434655`, etc.

Colores de tipo y de estado:

- Se crean equivalentes oscuros: fondo oscuro tintado, borde o acento saturado y texto claro tintado.
- Por ejemplo, `status-available-bg` es un verde muy oscuro y `on-status-available-bg` un verde claro.

Verificación: un script de prueba calcula el contraste de cada par texto/fondo usado (`on-X-bg` sobre `X-bg`, `on-surface` sobre `surface`, etc.) en ambos temas y falla si alguno queda por debajo de AA.

Los `dark-*` originales se conservan en la config, aunque dejan de ser necesarios.

### 3. Líneas SVG

`lineas-svg.js` cambia sus hexadecimales por variables CSS:

- `--linea-normal`
- `--linea-cadena`
- `--linea-habilita`
- `--linea-aprobada`
- `--linea-bloqueo`

Se asignan con `style.stroke`, no con el atributo `stroke`, porque `var()` solo es fiable en la propiedad CSS.

En oscuro:

| Línea | Color |
| --- | --- |
| normal y atenuada | gris claro con opacidad similar |
| cadena | `#B7C4FF` |
| habilita | verde más brillante (`#4ADE80`), grosor 4 |
| aprobada | `#22C55E`, grosor 3 |
| bloqueo | `#F87171`, discontinua |

Grosores, opacidades y trazo discontinuo no cambian. Las pruebas existentes de `lineas-svg` se ajustan para comprobar la variable en lugar del hexadecimal.

### 4. Aplicación sin destello

Un script clásico, no módulo y síncrono, `/js/infraestructura/tema-inicial.js`, se carga en `<head>` antes del CDN de Tailwind en las 4 páginas. Hace lo siguiente:

1. Lee `malla-sistemas:tema` dentro de un try/catch.
2. Resuelve la preferencia con `matchMedia('(prefers-color-scheme: dark)')`.
3. Pone o quita la clase `dark` en `<html>`.

Además, `tema.css` pone `color-scheme: light` o `dark` en `<html>`, para que barras de desplazamiento, `<select>` y controles nativos sigan el tema.

Va en `infraestructura/` porque toca `localStorage`. Es la única pieza no módulo y se documenta como excepción en AGENTS.md.

Alternativa descartada: un script inline repetido en cada HTML. Duplica código y no se puede probar.

### 5. Preferencia y selector

- **`infraestructura/tema-local.js`:** adaptador con `leer()` y `guardar(pref)`.
  - Usa `localStorage` y la clave `malla-sistemas:tema`.
  - Solo acepta `claro`, `oscuro` o `sistema`. Cualquier otro valor se trata como `sistema`.
  - Si `localStorage` falla, usa memoria.
- **`ui/tema.js`:**
  - Función pura `resolverTema(pref, sistemaOscuro)`, que devuelve `'claro'` u `'oscuro'`.
  - `montarSelectorTema(contenedor, { repo, documento, media })`, que pinta el selector.
- **El selector:** un grupo segmentado `role="group"` con `aria-label="Tema"` y tres botones con `aria-pressed`.
  - Cada botón lleva un ícono Material (`light_mode`, `dark_mode`, `contrast`) y su texto ("Claro", "Oscuro", "Sistema").
  - En pantallas angostas puede mostrar solo el ícono, siempre con `aria-label` completo.
  - Se elige un grupo de botones y no un `<select>` porque muestra el estado de un vistazo.
- **Al elegir una opción:**
  - Se guarda la preferencia y se aplica la clase en `<html>`.
  - Con `sistema` se escucha el `change` de `matchMedia`.
  - Se emite el evento `tema-cambiado` en `document`, que `turnstile-widget.js` usa para re-renderizar con `theme: 'light' | 'dark'`.
- **Montaje:** cada `*-main.js` monta el selector en un contenedor `data-selector-tema` agregado a la barra superior de su HTML.
- **Sincronía entre pestañas:** no es necesaria. Cada página lee la preferencia al cargar.

### 6. Turnstile

El widget de `acceso.html` se renderiza con `theme` según la clase `dark` de `<html>`. Si cambia el tema con el widget visible, se re-renderiza. Eso reinicia el desafío, lo cual es aceptable.

## Risks / Trade-offs

- [Algún color fijo en un HTML o JavaScript, fuera de la config, queda claro en modo oscuro] → Hacer un barrido con grep de `#[0-9A-F]{6}`, `bg-white`, `text-black`, `gray-*` y `slate-*` en `front/public`, y revisar visualmente cada pantalla y estado (carga, vacío, error, diálogos) en ambos temas.
- [Cambiar a variables altera sin querer el tema claro] → Antes y después, comparar los colores calculados (`getComputedStyle`) de un conjunto de elementos clave en tema claro. Deben ser idénticos.
- [Contraste insuficiente de los colores de estado en oscuro] → La prueba automática de contraste AA sobre todos los pares, más la revisión visual del usuario en la demo.
- [El CDN de Tailwind tarda y la página aparece sin estilos] → No cambia respecto a hoy. `tema.css` sí carga el fondo base, así que en oscuro el fondo ya es oscuro aunque Tailwind tarde.
- [`localStorage` bloqueado] → `tema-inicial.js` y el adaptador usan try/catch con respaldo en memoria. Se prueba.

## Migration Plan

1. Pruebas (`npm test`) y verificación headless en Chrome, en claro y oscuro, de las 4 páginas.
2. Desplegar solo el front con el procedimiento F:
   - El manifiesto de assets agrega `css/tema.css`, `js/infraestructura/tema-inicial.js`, `js/infraestructura/tema-local.js` y `js/ui/tema.js`, y actualiza los archivos modificados.
   - El back no se despliega.
3. Rollback: volver a subir los assets del commit anterior. No hay datos que migrar. La clave `malla-sistemas:tema` que quede en los navegadores se ignora.
