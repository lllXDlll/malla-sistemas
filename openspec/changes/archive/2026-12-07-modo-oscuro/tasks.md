# Tareas: modo oscuro

## 1. Tokens de color por tema

- [x] 1.1 Crear `front/public/css/tema.css`:
  - `:root` con las variables `--c-*` (formato `R G B`) de todos los colores semánticos actuales (`light-*`, `type-*`, `status-*`, `on-*`), con sus valores claros exactos.
  - `html.dark` con sus equivalentes oscuros.
  - `color-scheme` y el fondo base de `html`/`body`.
  - Verificar: el archivo define cada token que usa `tailwind-config.js`. Lo comprueba una prueba en `front/test/tema-tokens.test.js`.
- [x] 1.2 Cambiar en `front/public/js/tailwind-config.js` cada color semántico a `rgb(var(--c-…) / <alpha-value>)`. Conservar `arrow-*` y `dark-*`.
  - Verificar con `getComputedStyle` en Chrome headless: en tema claro, los colores de body, header, tarjetas (cada estado y tipo), botones y diálogos de las 4 páginas son idénticos a los de antes del cambio. Capturar la línea base antes de editar.
- [x] 1.3 Prueba de contraste en `front/test/tema-tokens.test.js`: para cada par texto/fondo usado (`on-X-bg`/`X-bg`, `on-surface`/`surface`, `on-surface-variant`/`surface-container-lowest`, `on-primary`/`primary`, `status-*` sobre `surface-container-lowest`, etc.), el contraste cumple AA en ambos temas.
  - Verificar: `npm test` en verde.
- [x] 1.4 Barrido de colores fijos fuera de la config: `#hex` en HTML y `ui/`, `bg-white`, `text-black`, `gray-*`, `slate-*`. Llevar cada uno a un token.
  - Verificar: el grep no devuelve coincidencias, salvo las que se documenten.

## 2. Líneas SVG

- [x] 2.1 `ui/lineas-svg.js`:
  - Usar variables `--linea-*` vía `style.stroke`, con valores claros iguales a los actuales y oscuros según design.md §3.
  - Mantener grosores, opacidades y el trazo discontinuo.
  - Ajustar `front/test/lineas-svg.test.js`.
  - Verificar: `npm test` en verde.
  - Verificar en headless: en oscuro, la línea "Se habilita" es verde y de grosor 4, y la de bloqueo es discontinua.

## 3. Preferencia y aplicación del tema

- [x] 3.1 `js/infraestructura/tema-local.js`:
  - `leer()` y `guardar(pref)` con la clave `malla-sistemas:tema`.
  - Validar que el valor sea `claro`, `oscuro` o `sistema`.
  - Respaldo en memoria si `localStorage` falla.
  - Pruebas en `front/test/infraestructura/`: valor válido, valor inválido que pasa a `sistema`, y storage que lanza error.
- [x] 3.2 `js/infraestructura/tema-inicial.js`: script clásico que aplica la clase `dark` en `<html>` según la preferencia y `prefers-color-scheme`.
  - Cargarlo en `<head>` de las 4 páginas antes del CDN, junto con `<link rel="stylesheet" href="/css/tema.css">`.
  - Verificar en headless con preferencia `oscuro`: el primer pintado tiene fondo oscuro. Comprobarlo con `document.documentElement.classList` y el `background-color` del body antes de `DOMContentLoaded`.
- [x] 3.3 `js/ui/tema.js`:
  - `resolverTema(pref, sistemaOscuro)`.
  - `montarSelectorTema(contenedor, deps)`: grupo `role="group"` con `aria-label="Tema"`, tres botones con `aria-pressed`, ícono y texto. Escucha `matchMedia` en modo Sistema y emite `tema-cambiado`.
  - Pruebas en `front/test/tema.test.js` con DOM falso: resolver las 6 combinaciones, que el clic aplique y guarde, que `aria-pressed` sea correcto y que con Sistema se siga el cambio de `matchMedia`.
- [x] 3.4 Agregar el contenedor `data-selector-tema` en la barra superior de las 4 páginas y montarlo desde `main.js`, `acceso-main.js`, `avance-main.js` y `planificador-main.js`.
  - Verificar en headless: el selector aparece en las 4 páginas, se puede operar con teclado, y la preferencia elegida en `/` se mantiene en `planificador.html` y tras recargar.
- [x] 3.5 `infraestructura/turnstile-widget.js`: renderizar con `theme` según el tema activo y re-renderizar ante `tema-cambiado`.
  - Verificar: prueba unitaria con un `turnstile` falso, y revisión visual de `acceso.html` en oscuro.

## 4. Verificación integral

- [x] 4.1 Revisión headless en tema oscuro de las 4 páginas, con capturas, sin colores claros residuales:
  - malla con cursos aprobado, se habilita, bloqueado, desaprobado, no marcable y opcional;
  - detalle abierto;
  - aviso al desmarcar;
  - diálogo de subir avance;
  - estados de carga, vacío y error;
  - planificador;
  - Mi avance;
  - acceso con pestañas y errores.
- [x] 4.2 Comprobar que cambiar de tema no altera el comportamiento: con un curso seleccionado y un filtro activo, cambiar de tema mantiene la selección, el filtro y la cadena, y no genera peticiones a `/api/*` (contar peticiones en headless).
- [x] 4.3 `npm test` completo en verde, en back y front.

## 5. Documentación y despliegue

- [x] 5.1 Actualizar `front/AGENTS.md`:
  - Tabla de colores con la columna "tema oscuro".
  - Nota de que `light-*` son tokens del tema activo.
  - Excepción de `tema-inicial.js` como script clásico.
  - Clave `malla-sistemas:tema`.
  - Verificar: revisión del diff.
- [x] 5.2 Desplegar solo el front (procedimiento F): manifiesto con los archivos nuevos y los modificados.
  - Verificar: los hashes de todos los archivos públicos coinciden con los locales (`curl -L` en los HTML), y `/` en producción carga `tema.css` y muestra el selector.
- [x] 5.3 Demo al usuario en producción: cambiar entre Claro, Oscuro y Sistema en las 4 páginas.
  - Verificar: confirmación del usuario.

## Workflow follow-up

- Commit "modo-oscuro: …" en el repo `malla-sistemas` tras la confirmación del usuario.
- Archivar el change y sincronizar `tema-visual` a `openspec/specs/`.
