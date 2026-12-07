# Design

## Context

Para la motivación, ver proposal.md, sección "Why". Estado actual del front (`documentos/malla-sistemas/front/public/js`):

- **`dominio/caminos.js`**: tiene `dependientes`, `antecesores` y `ordenarCodigos`. Faltan `caminosAlAprobar` y `consecuenciasAlDesaprobar`. No existe `dominio/avance-grado.js`.
- **`aplicacion/marcar-estado.js`**:
  - `modelo()` devuelve `estados`, `evaluaciones`, `creditos` y `semestresAprobables`.
  - `confirmar` y `aprobarSemestre` cambian los estados antes de esperar a la red y los revierten si el guardado falla.
- **`ui/malla.js`**:
  - Pinta cada tarjeta con un estilo (`normal`, `aprobado`, `desaprobado`, `bloqueado`) y un resalte de cadena (`seleccionado`, `cadena`, `atenuado`).
  - Las tarjetas ya tienen pie de situación (`data-situacion-texto`) y texto para lectores de pantalla.
- **`ui/lineas-svg.js`**: dibuja las 33 líneas con tres estilos (`normal`, `cadena`, `atenuado`) y las redibuja al cambiar el tamaño.
- **`ui/detalle.js`**: panel con Cerrar y Esc. No tiene "Simular desaprobado".
- **`main.js`**:
  - Cola de cambios y `guardar(cambio)`, que pinta enseguida y repinta al terminar o al revertir.
  - Selección con `seleccionar` y `quitarSeleccion`.
- **Lo que trae Stitch**:
  - `malla_consecuencia_al_desaprobar` trae el aviso `#alert-blocked` (rojo, candado, botón para cerrar).
  - `malla_detalle_abierto` trae el botón "Simular desaprobado".
  - `malla_curricular` trae el botón "Limpiar".
  - `mi_avance` trae las barras, incluida una de "Extracurriculares" que el plan no tiene, más Exportar e Importar (HU08).
- **Colores del sistema de diseño** (`js/tailwind-config.js`):
  - `status-available` (#15803D, verde intenso): "Se habilita".
  - `status-open-path` (#047857) y `status-open-path-bg`: camino abierto.
  - `status-blocked` (#B91C1C) y `status-blocked-bg`: bloqueado por desaprobado.
- **Restricciones**:
  - Reglas de capas de `front/AGENTS.md`.
  - Sin dependencias npm.
  - Sin entorno local de Workers: el front se prueba en Node, en Chrome sin interfaz contra un servidor estático con la API simulada, y desplegado con el procedimiento F.

## Goals / Non-Goals

**Goals:**
- Todo cálculo de consecuencias y de avance vive en `dominio/` y se prueba con los casos D14, D15, D16, D22 y D23.
- La UI no calcula reglas: recibe del modelo o de la aplicación las listas ya hechas.
- El rojo real se deriva de los estados guardados, así se ve igual al recargar y en otro navegador. El verde y la simulación son estados pasajeros de la pantalla.

**Non-Goals:**
- Guardar en el servidor la simulación, el verde o la casilla de inglés.
- Verde para "Aprobar semestre" (varios cursos a la vez).
- Cambios en el back o en D1.

## Decisions

### D1. Funciones de dominio

- **`caminosAlAprobar(cursos, estados, codigo)`**:
  - Evalúa la malla con `evaluarMalla` antes y después de agregar `{ [codigo]: 'aprobado' }`.
  - `seHabilitan` son los cursos que estaban `bloqueado` y quedan `habilitado`.
  - `caminoAbierto` son los `dependientes(codigo)` que no están aprobados ni en `seHabilitan`.
  - `porCreditos` son los de `seHabilitan` que no están en `dependientes(codigo)`.
  - Las listas se ordenan con `ordenarCodigos`.
- **`consecuenciasAlDesaprobar(cursos, codigo)`**: `bloqueados` es `dependientes(codigo)`, más la suma de sus créditos y sus aristas. No mira los estados, porque R10 da el mismo resultado en un cambio real y en una simulación.
- **Aristas**: una función interna `aristasEntre(cursos, conjunto)` devuelve `{ desde, hacia }` para cada prerrequisito con los dos extremos en el conjunto. Las ordena por el curso de llegada (semestre y código) y luego por el de salida. Con eso D14 da `IS-182→IS-281` y `IS-281→IS-282` en ese orden.
- **`avanceGrado(cursos, estados, requisitos, { ingles })`**:
  - Devuelve una fila por cada requisito, en el orden de la API.
  - Obligatorias cuenta los aprobados no electivos y electivas los aprobados electivos.
  - Idioma da `cantidad: 1, creditos: <creditos del requisito>` si `ingles`, y 0 si no.
  - `completo` exige `cantidad >= cantidadRequerida` y `creditos >= creditosRequeridos`.
  - Una categoría que no se reconoce se devuelve en 0, sin lanzar error.

### D2. Rojo real desde el modelo

- `marcar-estado.modelo()` agrega `bloqueadosPor`: un diccionario `{ codigo: [X, ...] }` armado con `consecuenciasAlDesaprobar` de cada curso desaprobado X.
- También agrega `aristasRojas`: la unión de sus aristas, sin repetidas.
- Por R14, ningún dependiente de un desaprobado está aprobado, así que no hay conflicto con el estilo `aprobado`.
- **Alternativa descartada**: calcularlo en `ui/malla.js`. Se descartó porque la UI no debe aplicar reglas; además el modelo ya se recalcula en cada cambio y al revertir.

### D3. Verde pasajero en `main.js`

1. En `cambiarEstado`, si el nuevo estado es `aprobado` y `previsualizar` lo permite, `main.js` pide `marcador.caminosAlAprobar(codigo)` antes de confirmar. Ese método calcula sobre los estados actuales.
2. Pinta el verde junto con el cambio. Si el guardado falla, lo quita al revertir.
3. Cualquier otro cambio de estado, un clic en una tarjeta o "Limpiar" quitan el verde. Aprobar otro curso lo reemplaza.

- `vista.mostrarConsecuencias({ verdes, simulacion })` y `vista.quitarConsecuencias()` guardan este estado pasajero en la vista. `lineas` recibe lo mismo.
- **"Alcanzaste N créditos"**: N son los créditos aprobados después del cambio, que salen de `modelo().creditos`.

### D4. Simulación

- `aplicacion/simular-desaprobado.js` exporta `simularDesaprobado({ cursos, codigo })`. Devuelve `{ codigo, bloqueados, creditos, aristas }` a partir de `consecuenciasAlDesaprobar`.
- No recibe el repositorio de progreso, así que no puede guardar nada.
- `marcar-estado` expone `cursos()` para que `main.js` le pase el catálogo cargado.
- El panel de detalle recibe `alSimular(codigo)`. `main.js` pinta el rojo de la simulación y muestra el aviso con el prefijo "Simulación: ".
- La simulación termina al cerrar el aviso, al pulsar "Limpiar", al cerrar el detalle o con cualquier cambio de estado.
- **Alternativa descartada**: usar `previsualizar(codigo, 'desaprobado')`. Se descartó porque solo da los desmarcados aprobados, no todos los dependientes, y R10 pide los dependientes.

### D5. Prioridad de estilos de tarjeta

Una tarjeta toma el primer estilo que le corresponda, en este orden:

1. Rojo de la simulación.
2. Aprobado (verde fijo, con los colores `status-open-path`).
3. Rojo real.
4. Verde intenso ("Se habilita", colores `status-available`).
5. Desaprobado ("Volver a llevar").
6. Bloqueado (gris, con motivos).
7. Normal.

- **Cambio tras la primera demo**: se quitó el verde claro de "Camino abierto". Aprobar un curso solo deja llevar el siguiente inmediato, así que solo se resalta `seHabilitan`. A cambio, el curso aprobado y todas las líneas que salen de él quedan verdes mientras siga aprobado. El dominio sigue calculando `caminoAbierto` (D14), pero la UI no lo usa.

- **Pie de la tarjeta**:
  - Con rojo muestra solo "Bloqueado por X[, Y]" (spec de `elegibilidad-cursos`).
  - Con verde intenso muestra "Se habilita" y, si corresponde, "Alcanzaste N créditos".
- El selector sigue deshabilitado si el curso está bloqueado (R13), aunque se vea verde o rojo.
- Íconos: `lock_open` para los verdes y `lock` para el rojo, siempre con texto.
- El texto `sr-only` de la tarjeta suma la consecuencia ("Se habilita al aprobar IS-182", por ejemplo).
- El resalte de cadena (anillo y atenuado) se combina con estos estilos sin reemplazarlos.

### D6. Líneas

- `lineas-svg.js` agrega la función pura `estiloArista(arista, consecuencias, enCadena)`, que se prueba en Node, y estos estilos:
  - `habilita`: `#15803D`, 3 px, continua.
  - `aprobada`: `#047857`, 2 px, continua. Toda arista que sale de un curso aprobado; es permanente y no la quitan "Limpiar" ni la selección.
  - `bloqueo`: `#B91C1C`, 2 px, `stroke-dasharray="6 4"`.
- La prioridad es rojo, luego `habilita` (arista del verde pasajero que llega a un curso de `seHabilitan`), luego `aprobada`, luego cadena, atenuado o normal.
- Las líneas coloreadas se dibujan al final para quedar encima.
- El atributo `data-resalte` de cada línea pasa a valer `habilita`, `aprobada` o `bloqueo` para poder verificarlas.

### D7. Aviso de bloqueo y "Limpiar"

- `ui/consecuencias.js`:
  - Exporta la función pura `textoAvisoBloqueo({ cantidad, creditos, simulacion })`, con singular, plural y "No se bloquea ningún curso".
  - `crearAvisoBloqueo({ alCerrar })` controla la región copiada de `#alert-blocked`, con `role="alert"`, oculta al cargar.
- El aviso aparece solo en el momento del cambio a desaprobado o al simular, nunca al cargar.
- "Limpiar" va en la barra de la leyenda de `index.html`, adaptado de `#btn-clear-filters`. Llama a `limpiar()` en `main.js`, que cierra el detalle (y con eso quita la selección), quita el verde y la simulación y oculta el aviso de simulación.

### D8. Mi avance

- `avance.html` tiene su propia raíz, `js/avance-main.js`, igual que `acceso.html`. Sus pasos:
  1. En paralelo, pide `cuentas.usuarioActual()`, `catalogo.listarCursos()` y `catalogo.listarRequisitos()`.
  2. Elige `crearProgresoRemoto` o `crearProgresoLocal` como en `main.js`.
  3. Obtiene los estados normalizados con `crearMarcadorEstado(...).cargar(cursos)`, que es la misma normalización R14 de la malla.
  4. Calcula `avanceGrado` y pinta con `ui/avance.js`.
- `ui/avance.js` exporta la función pura `textoBarra(fila)`, que devuelve el texto, el porcentaje y si está completa:
  - El porcentaje es `min(creditos / creditosRequeridos, 1)`, redondeado.
  - El texto de obligatorias y electivas es "N de M cursos · A de B créditos". El de idioma es "A de B créditos".
- `infraestructura/ingles-local.js`:
  - Expone `leer()` y `guardar(valor)` sobre la clave `malla-sistemas:ingles-acreditado`.
  - Hay una sola clave por navegador, haya o no sesión (defecto de P09).
  - Si el almacén falla, sigue en memoria, igual que `progreso-local`.
- La barra de sesión reutiliza `ui/sesion.js` (`crearBarraSesion`). Por eso `avance.html` copia los atributos `data-sesion-*` de `index.html`.
- Del export de Stitch:
  - Se quitan la barra "Extracurriculares", los botones Exportar e Importar y la configuración repetida de Tailwind.
  - El enlace "Planificador" no se agrega hasta que exista la página.
- **Alternativa descartada**: calcular el avance dentro de `main.js` y mostrarlo en la malla. Se descartó porque Stitch y `docs/01` definen una página propia, y así la malla no carga lo que no usa.

### D9. Pruebas

- **Dominio**: D14, D15, D16, D22 y D23 en `test/dominio/caminos.test.js` y en el nuevo `test/dominio/avance-grado.test.js`, con `catalogo-prueba.js`. Se escriben primero y se muestra que fallan.
- **Aplicación**:
  - `simularDesaprobado` da D16.
  - `modelo().bloqueadosPor` con IS-482 desaprobado vale `{ 'IS-581': ['IS-482'], 'IS-582': ['IS-482'] }`.
  - `caminosAlAprobar` del marcador usa los estados previos.
- **UI pura**:
  - `estiloArista`.
  - `textoAvisoBloqueo` en sus tres casos.
  - Texto "Bloqueado por" con uno y con dos cursos.
  - `textoBarra`.
- **Chrome sin interfaz**: contra un servidor estático con `/api/*` simulado, se verifican la demo del sprint (IS-182, IS-482 y Simular), "Limpiar", la recarga, `avance.html` con y sin la casilla, el móvil y que no haya errores de consola. El servidor vive en el scratchpad, no en el repositorio.

## Risks / Trade-offs

- **[Riesgo] Con muchos dependientes, el verde claro llena media malla al aprobar un curso temprano.** Por ejemplo, aprobar IS-182 en el plan real abre caminos hacia unos 15 cursos. Mitigación: es lo que pide R9. El verde claro es suave y se quita con "Limpiar" o con un clic.
- **[Riesgo] Puede haber varios desaprobados a la vez, con mucho rojo y textos largos.** Mitigación: el texto nombra todos los cursos ("Bloqueado por IS-482, IS-481") con `line-clamp`, y el `aria-label` lleva el texto completo.
- **[Riesgo] Un estilo visual pasajero puede quedar pegado tras un error.** Mitigación: `guardar` en `main.js` llama a `quitarConsecuencias()` en el camino del error antes de repintar. Una prueba de `marcar-estado` cubre la reversión, y la de Chrome cubre el flujo.
- **[Riesgo] La casilla de inglés no viaja entre dispositivos con cuenta.** Mitigación: P09 sigue abierto con su defecto. La página lo dice junto a la casilla: "Se guarda en este navegador".

## Migration Plan

1. Pruebas de dominio en rojo, implementación y luego pruebas en verde.
2. Aplicación y UI, con sus pruebas en Node y la revisión en Chrome sin interfaz.
3. Procedimiento F: desplegar el front. El back sigue en su versión actual.
4. **Rollback**: volver a desplegar la versión anterior de los assets con F. No hay datos que migrar: la clave nueva de localStorage la ignora el código anterior.
