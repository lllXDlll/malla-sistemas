# Propuesta: barra superior estable

## Why

Al pasar entre Malla, Planificador, Mi avance y Acceso, la barra superior se arma por partes y se desacomoda varias veces antes de quedar quieta. Así se ve mal cada cambio de página.

Medición en producción del 2026-12-07, con Chrome a 1400 px de ancho y una visita repetida a `/` como invitado:

| Tiempo | Qué aparece | Efecto en la barra |
| --- | --- | --- |
| ≈ 230 ms | Título, navegación y créditos | Primer pintado, con la barra incompleta |
| ≈ 550 ms | Selector de tema, creado por `ui/tema.js` | La navegación salta de x=653 a x=534 |
| ≈ 700–850 ms | "Iniciar sesión" o el nombre, tras `GET /api/me` | La navegación salta de x=534 a x=470 |
| ≈ 1000 ms | Barra de desplazamiento de la página | Todo se corre 15 px |

Pasa igual en `planificador.html` y `avance.html`. En `acceso.html` la navegación salta de x=755 a x=636 cuando aparece el selector.

Las causas son tres:
- El selector de tema y la zona de sesión no existen en el primer pintado.
- La barra reparte el espacio libre entre sus tres grupos (`justify-between`), así que la navegación se mueve cada vez que cambia el ancho del grupo de la derecha.
- La barra de desplazamiento aparece tarde y angosta la página.

## What Changes

- **Selector de tema en el HTML:**
  - El selector Claro, Oscuro y Sistema viene escrito en el HTML de las 4 páginas, en vez de crearlo el JavaScript.
  - La opción activa se ve marcada desde el primer pintado.
  - `ui/tema.js` ya no crea el selector: usa el que está en la página.
- **Sesión recordada:**
  - El navegador recuerda el último estado de sesión, invitado o con sesión, y el nombre visible.
  - La barra muestra ese estado desde el primer pintado y `GET /api/me` lo confirma o lo corrige después.
  - Se guarda solo el nombre, nunca el token ni el correo.
  - Se actualiza al iniciar sesión, al crear cuenta, al cerrar sesión y cada vez que `GET /api/me` responde.
- **Ancho estable del grupo de la derecha:** con todos sus elementos presentes desde el primer pintado, el grupo de la derecha ya no cambia de ancho y la navegación deja de moverse. No cambia la disposición actual de la barra.
- **Contador de créditos:** reserva el ancho de 3 dígitos, para que pasar de "0" a "128" no empuje a sus vecinos.
- **Barra de desplazamiento:** la página reserva siempre su espacio, para que no haya un corrimiento de 15 px cuando aparece.
- **Lo que no cambia:** textos, colores, orden de los elementos, comportamiento de la sesión, del tema y de la navegación.

## Capabilities

### New Capabilities
- `barra-superior`: estabilidad visual de la barra superior común de las 4 páginas. Cubre:
  - Que todos sus elementos estén presentes desde el primer pintado.
  - Que la navegación no se mueva mientras carga la página.
  - Que no haya corrimientos por la barra de desplazamiento.

### Modified Capabilities
- `acceso-vista`: el requisito "Estado de sesión en la barra superior" pasa a mostrar desde el primer pintado el último estado conocido, guardado en el navegador, y a confirmarlo con `GET /api/me`.

## Impact

Solo el front (`malla-front-e07`). El back, la API y la base de datos no cambian.

- **Páginas:** `index.html`, `planificador.html`, `avance.html` y `acceso.html`.
  - Marcado estático del selector de tema.
  - Ancho mínimo del contador de créditos.
- **Script inicial:** `js/infraestructura/tema-inicial.js` pasa a `js/infraestructura/pintado-inicial.js` y aplica también el estado de sesión recordado. Sigue siendo el único script clásico.
- **`css/tema.css`:**
  - Reglas para el estado inicial del selector y de la zona de sesión.
  - `scrollbar-gutter`.
- **Nuevo** `js/infraestructura/sesion-local.js`: guarda el estado de sesión recordado.
- **Archivos que se adaptan:**
  - `js/ui/tema.js`, `js/ui/sesion.js` y los 4 `*-main.js`.
  - Las pruebas de tema, sesión y script inicial.
  - `front/AGENTS.md`.
