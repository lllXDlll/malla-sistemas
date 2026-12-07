# Design

## Context

Estado del front después del Sprint 1:

- `front/public/js/` tiene las capas `infraestructura/` (`api-cliente`, `catalogo-api`) y `ui/` (`malla`, `detalle`), más `main.js` como raíz de composición.
- `ui/malla.js` dibuja cada tarjeta dos veces, una vez en las columnas de escritorio (`#columnas-escritorio`) y otra en los bloques plegables de móvil (`#bloques-movil`). CSS oculta una de las dos según el ancho.
- `index.html` ya trae `svg#prereq-layer` dentro de `#grid-stage`, vacío.
- El panel de detalle (`ui/detalle.js`) expone `abrir(codigo, tarjeta)` y `cerrar()`, y devuelve el foco a la tarjeta.

Lo que fija la documentación:

- Las reglas, los nombres de funciones y los casos D01 a D34 están en `docs/02-DOMINIO-MALLA.md`.
- Las capas del navegador están en `front/AGENTS.md`: el dominio es puro, la UI no llama a `fetch` ni a `localStorage`, y la UI solo importa constantes del dominio.
- `docs/01` sección 2 ya lista `aplicacion/marcar-estado`, `infraestructura/progreso-local` y `ui/lineas-svg`, así que este sprint no cambia la estructura de carpetas.

Motivación: ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Que el dominio cumpla exactamente D01 a D13 y D24 a D33, sin tocar el DOM.
- Que el estado marcado sea siempre coherente (R13 y R14), también al cargar un avance guardado.
- Que la UI se actualice sin volver a dibujar la malla, para no perder el foco ni el scroll.

**Non-Goals:**
- El verde de "Se habilita" y el rojo de "Bloqueado por X" (HU21 y HU22, Sprint 4). Por eso tampoco hay botón "Limpiar" ni se usa `caminosAlAprobar`.
- Cuentas y `progreso-remoto.js` (Sprint 3). `main.js` usa siempre el adaptador local.
- Mostrar `opcional` en la UI (HU11, Sprint 5). El dominio lo calcula porque D10 lo exige.
- Búsqueda y filtros (HU04).

## Decisions

### 1. Dominio: índice interno y una función nueva `normalizarEstados`

`evaluarMalla` construye un índice por código y devuelve un objeto plano indexado por código.

R14 se implementa como un cierre desde un conjunto vacío:
1. Se recorren los aprobados y se agrega cada uno cuyos prerrequisitos ya estén en el conjunto y cuyo mínimo se cubra con los créditos del conjunto.
2. Se repite hasta que no entre ninguno más.
3. Al final se conservan los desaprobados que cumplen sus requisitos.

`aplicarCambio` aplica primero el cambio pedido y después el cierre.

Al cargar el avance guardado hace falta el mismo cierre sin ningún cambio, porque lo guardado puede estar dañado o venir de una versión anterior del catálogo. Para eso se agrega `normalizarEstados(cursos, estados)` a `coherencia.js`:
- Descarta los códigos que no existen en el catálogo y los valores que no son `aprobado` ni `desaprobado`.
- Aplica R14 y devuelve `{ estados, desmarcados }`.

Como `AGENTS.md` exige nombres documentados, la función se agrega primero a la tabla de `docs/02` sección 3, junto con un caso de prueba nuevo (D35), y se avisa al usuario.

Alternativa descartada: llamar a `aplicarCambio` con un curso ficticio. Ensucia la interfaz y no filtra los códigos desconocidos.

### 2. Aplicación: `crearMarcadorEstado({ progreso })` en dos pasos

`aplicacion/marcar-estado.js` recibe el repositorio por parámetro y expone:

- `cargar(cursos)`:
  - Lee `progreso.listar()` y aplica `normalizarEstados`.
  - Si algo se descartó, lo quita del repositorio.
  - Devuelve el modelo de vista.
- `previsualizar(codigo, nuevoEstado)`: devuelve el resultado de `aplicarCambio` sin guardar nada.
- `confirmar(resultado)`:
  - Compara el estado anterior con el nuevo.
  - Llama a `guardar(codigo, estado)` por cada curso que cambió de valor y a `quitar(codigo)` por cada curso que pasó a pendiente.
  - Devuelve el modelo de vista.
- `aprobarSemestre(semestre)`:
  - Solo actúa si `semestreAprobable` lo permite.
  - Aplica `aplicarCambio(..., 'aprobado')` a cada curso sin aprobar del semestre, en orden de código, y guarda.
- Modelo de vista: `{ estados, evaluaciones, creditos, semestresAprobables }`.

El paso de previsualizar a confirmar permite mostrar el aviso de HU06 sin guardar nada, y "Cancelar" no deja rastro.

Cambio a cambio, en lugar de guardar el diccionario completo, porque es la interfaz común con `progreso-remoto` (`PUT` y `DELETE` por curso, Sprint 3).

### 3. Infraestructura: `crearProgresoLocal({ almacen = globalThis.localStorage })`

- Guarda el avance como un JSON `{ codigo: estado }` bajo la clave `malla-sistemas:progreso-invitado`. La clave no estaba en la documentación; se anota en `docs/01` junto a la capa de infraestructura.
- `listar()` devuelve una copia del avance y `{}` si no hay nada guardado o el JSON está mal formado.
- Si `localStorage` no está disponible o lanza un error (modo privado, cuota llena), el adaptador sigue funcionando en memoria y la página no muestra error.
- El almacén se recibe por parámetro para probarlo con uno falso.

### 4. UI: dibujar una vez, actualizar en el lugar

`crearVistaMalla` sigue dibujando las tarjetas con `mostrar(cursos)`.

Las tarjetas ganan tres elementos:
- El selector segmentado de Stitch: un grupo `role="group"` con `aria-label` "Estado de IS-281" y tres botones "Pend.", "Apr." y "Des.", con `aria-label` completo (Pendiente, Aprobado, Desaprobado) y `aria-pressed` en el activo. Se eligió en lugar de un `<select>` (la idea inicial) porque `front/AGENTS.md` pide conservar la estructura de Stitch y acepta los textos abreviados con `aria-label` completo. No usa `id`, así que las dos tarjetas de cada curso no chocan.
- Una zona de motivos.
- Una marca de estado.

El encabezado de cada semestre gana el botón "Aprobar semestre", con `aria-label` "Aprobar todos los cursos del semestre IV".

`actualizar(modelo)` recorre `[data-curso]` (las dos tarjetas de cada curso) y actualiza:
- El atributo `data-situacion`, del que dependen las clases.
- El botón activo (`aria-pressed`) y el `disabled` de los tres botones del selector.
- Los textos de motivo ("Falta IS-281", "Faltan 1 créditos (mínimo 63)"), con un candado cerrado.
- "Volver a llevar", con borde rojo, en los desaprobados.
- Una marca de verificación y el texto "Aprobado" en los aprobados.
- El `disabled` de cada botón de semestre.
- El contador "Créditos aprobados: N", con `aria-live="polite"`.

Un clic dentro del selector se atiende antes que el de la tarjeta y no la selecciona. La vista solo emite `alCambiarEstado(codigo, estado)` y `alAprobarSemestre(semestre)`; `main.js` decide qué hacer.

Los textos salen de funciones puras exportadas que se prueban con `node --test`: `textoMotivo(motivo)` y `textoAvisoDesmarcar(codigos)`.

Alternativa descartada: volver a dibujar las 124 tarjetas en cada cambio. Es más simple, pero pierde el foco del selector y el estado abierto de los bloques móviles.

### 5. Aviso de HU06 con `<dialog>` nativo

El marcado se toma de `stitch/malla_aviso_al_desmarcar` y se agrega a `index.html` como `<dialog id="aviso-desmarcar">`.

- `showModal()` atrapa el foco, y Esc equivale a "Cancelar".
- El texto usa singular o plural:
  - "Se desmarcará IS-282 porque deja de cumplir sus requisitos".
  - "Se desmarcarán IS-281 e IS-282 porque dejan de cumplir sus requisitos". La lista se une con comas y la conjunción "e" antes de un código que empieza por I; si no, "y".
- "Continuar" llama a `confirmar`. "Cancelar" y Esc vuelven el selector a su valor anterior.
- El foco vuelve al selector en ambos casos.

Alternativa descartada: `confirm()` del navegador, porque no respeta el diseño de Stitch ni permite los textos exactos.

### 6. Cadena: el dominio calcula y la UI pinta

- Al hacer clic en una tarjeta, `main.js`:
  1. Calcula el conjunto con `antecesores` y `dependientes` (la raíz puede importar el dominio).
  2. Llama a `vista.resaltar(codigo, conjunto)` y abre el detalle.
- `vista.resaltar` marca `data-resalte="seleccionado|cadena|atenuado"` en las tarjetas y agrega a las de la cadena un texto `sr-only` ("En la cadena de IS-581").
- `ui/detalle.js` gana la opción `alCerrar`, y `main.js` la usa para llamar a `vista.quitarResaltado()`.
- `ui/lineas-svg.js`:
  - `calcularRuta(rectOrigen, rectDestino, rectContenedor)` es pura y se prueba. Devuelve un `d` de curva cúbica del borde derecho del prerrequisito al borde izquierdo del curso.
  - `crearLineas({ svg, contenedor, cursos })` dibuja un `<path>` gris por arista con `data-desde` y `data-hacia`, y expone `redibujar()` y `resaltar(conjunto)`.
  - Solo dibuja si `#columnas-escritorio` está visible, porque en móvil no hay líneas.
  - Un `ResizeObserver` sobre `#grid-stage` redibuja, cubriendo el cambio de tamaño de la ventana y el de las tarjetas cuando aparecen motivos. Además se redibuja tras cada `actualizar`.

## Risks / Trade-offs

- [Cada curso tiene dos tarjetas, de escritorio y de móvil] → Toda actualización usa `querySelectorAll('[data-curso="X"]')`, y los `id` llevan un sufijo. Una prueba en Chrome sin interfaz verifica que las dos cambian.
- [Las líneas quedan desalineadas si cambia la altura de las tarjetas] → `ResizeObserver` más un redibujado tras `actualizar`.
- [Un avance guardado viejo o manipulado deja cursos bloqueados marcados] → `normalizarEstados` al cargar (decisión 1).
- [Un curso marcado con el selector deshabilitado no podría volver a pendiente] → No ocurre: por R14 todo curso marcado cumple sus requisitos, así que solo se deshabilita el selector de cursos pendientes, donde "Pend." ya es el activo.
- [Ningún texto puede depender solo del color] → Cada estado lleva un ícono y un texto, como pide la tabla de colores de `front/AGENTS.md`.

## Migration Plan

1. `npm test` en la raíz pasa completo.
2. Se despliega solo el front con el procedimiento F. La sesión de subida lleva el manifiesto completo y solo se suben los archivos con un hash nuevo. El back no se vuelve a desplegar.
3. Se verifica en la URL pública con Chrome sin interfaz (scripts CDP del scratchpad) y después lo confirma el usuario en escritorio y en móvil.
4. Para volver atrás, se despliega el front del commit anterior con el mismo procedimiento. No hay datos en D1 que revertir: el avance del invitado vive en su navegador.
