# Tasks

Repositorio: `documentos/malla-sistemas` (rutas relativas a él). Cada grupo termina con `npm test` en verde y un commit, con el pie de coautoría habitual, que se sube a GitHub.

## 1. Pruebas del dominio primero (tareas 2.1 y 2.2 del sprint)

- [x] 1.1 Agrega `normalizarEstados` a la tabla de `docs/02-DOMINIO-MALLA.md` sección 3 y el caso D35 a la sección 5:
  - Entrada `{IS-282: aprobado, XX-999: aprobado, IS-181: 'otro'}`.
  - Resultado `estados: {}`, `desmarcados: ['IS-282']`.
  - Verifica que el doc lo muestra y avisa al usuario del nombre nuevo.
- [x] 1.2 Crea `front/test/dominio/catalogo-prueba.js` con los 22 cursos de `docs/02` sección 4, completando `ht`, `hp`, `hl`, `serie` y `nombre`. Verifica con un `node -e` que exporta 22 cursos.
- [x] 1.3 Escribe en `front/test/dominio/` las pruebas D01 a D13 y D24 a D33 (más D35), una prueba por caso con el ID en el nombre. Comprueba también que `aplicarCambio` no modifica el diccionario recibido.
- [x] 1.4 Ejecuta `npm test -w front` y muestra al usuario que esas pruebas fallan (módulos inexistentes) y que las 14 anteriores siguen pasando. Commit.

## 2. Dominio (tarea 2.3)

- [x] 2.1 Implementa `front/public/js/dominio/elegibilidad.js` con `creditosAprobados`, `evaluarCurso` y `evaluarMalla` (R1 a R7). Verifica que D01 a D10 pasan.
- [x] 2.2 Implementa `front/public/js/dominio/caminos.js` con `dependientes` y `antecesores` (R8 y R16, orden por semestre y código). Verifica que D11, D12, D24 y D25 pasan.
- [x] 2.3 Implementa `front/public/js/dominio/coherencia.js` con `aplicarCambio`, `semestreAprobable` y `normalizarEstados` (R13 a R15 con cierre desde vacío). Verifica que D13 y D26 a D35 pasan.
- [x] 2.4 Verifica con `grep` que `dominio/` no usa `document`, `window`, `fetch` ni `localStorage`. Ejecuta `npm test` en la raíz con todo en verde. Commit.

## 3. Persistencia y aplicación (tarea 2.4)

- [x] 3.1 Escribe las pruebas de `infraestructura/progreso-local.js` con un almacén falso:
  - `listar`, `guardar` y `quitar`.
  - Clave `malla-sistemas:progreso-invitado`.
  - JSON dañado da `{}`.
  - Un almacén que lanza errores sigue funcionando en memoria.

  Verifica que fallan y después implementa hasta que pasen.
- [x] 3.2 Escribe las pruebas de `aplicacion/marcar-estado.js` con un progreso falso:
  - `cargar` normaliza y limpia lo descartado.
  - `previsualizar` no guarda.
  - `confirmar` llama a `guardar` y `quitar` solo en los cursos cambiados (caso D13).
  - `aprobarSemestre` respeta `semestreAprobable` (D32 y D33).
  - El modelo de vista trae los créditos (D01 y D02).

  Verifica que fallan y después implementa hasta que pasen.
- [x] 3.3 Anota en `docs/01-ARQUITECTURA.md` la clave de `localStorage` del invitado. Ejecuta `npm test` en verde. Commit.

## 4. Estados en la malla: HU05 y HU09 (tarea 2.5)

- [x] 4.1 Agrega a `ui/malla.js` las funciones puras `textoMotivo` y `textoAvisoDesmarcar` con sus pruebas:
  - "Falta IS-281" y "Faltan 1 créditos (mínimo 63)".
  - Singular y plural del aviso, con "e" antes de I.

  Verifica que fallan y luego que pasan.
- [x] 4.2 Agrega a cada tarjeta, en escritorio y en móvil:
  - El selector de 3 estados, con `label` accesible y sin propagar el clic a la tarjeta.
  - La zona de motivos con candado.
  - "Volver a llevar" con borde rojo, y la marca "Aprobado".

  Agrega también el botón "Aprobar semestre" en cada encabezado y el contador "Créditos aprobados" en `index.html`. Implementa `actualizar(modelo)` sin volver a dibujar la malla.
- [x] 4.3 Conecta en `main.js` el progreso local y el marcador:
  - Carga el avance después del catálogo.
  - `alCambiarEstado` pasa por `previsualizar` y `confirmar`.
  - `alAprobarSemestre` usa `aprobarSemestre`.
- [x] 4.4 Verifica en Chrome sin interfaz, contra un servidor estático local de `front/public` con la API simulada o contra la URL pública tras desplegar:
  - Con IS-181 e IS-182 aprobados, IS-281 e IS-283 están habilitados e IS-282 muestra "Falta IS-281" con el selector deshabilitado.
  - El contador da 8 con MA-181 y LE-181.
  - FI-181 desaprobado muestra "Volver a llevar".
  - El botón del semestre IV está deshabilitado y el del I habilitado.
  - El avance sobrevive a una recarga.
  - No hay errores en consola.

  Ejecuta `npm test` en verde. Commit.

## 5. Cadena de prerrequisitos: HU03 (tarea 2.6)

- [x] 5.1 Escribe la prueba de `calcularRuta` en `ui/lineas-svg.js` (puntos de borde derecho a borde izquierdo relativos al contenedor), verifica que falla y luego que pasa.
- [x] 5.2 Implementa `crearLineas`:
  - Un `path` gris por prerrequisito, con `data-desde` y `data-hacia`.
  - Redibujo con `ResizeObserver` y tras `actualizar`.
  - Sin líneas en móvil.
- [x] 5.3 Agrega la selección:
  - `vista.resaltar` y `vista.quitarResaltado`, con texto `sr-only` para la cadena.
  - La opción `alCerrar` en `ui/detalle.js`.
  - El cálculo de la cadena en `main.js` con `antecesores` y `dependientes`.
- [x] 5.4 Verifica en Chrome sin interfaz:
  - Hay 33 `path` en escritorio.
  - Al cambiar el ancho, los extremos de las líneas siguen en los bordes de las tarjetas.
  - Clic en IS-581: quedan resaltados MA-181, ES-282, IS-481, IS-482 e IS-582 y atenuado el resto.
  - Esc quita el resaltado y devuelve el foco a la tarjeta.

  Ejecuta `npm test` en verde. Commit.

## 6. Aviso y cascada: HU06 (tarea 2.7)

- [x] 6.1 Agrega a `index.html` el `<dialog id="aviso-desmarcar">` adaptado de `stitch/malla_aviso_al_desmarcar`, con "Continuar" y "Cancelar".
- [x] 6.2 En `main.js`:
  - Si `previsualizar` trae `desmarcados`, se muestra el aviso.
  - "Continuar" confirma.
  - "Cancelar" y Esc devuelven el selector a su valor anterior.
  - Sin desmarcados, se aplica directo.
- [x] 6.3 Verifica en Chrome sin interfaz:
  - IS-182, IS-281 e IS-282 aprobados; IS-281 a pendiente muestra "Se desmarcará IS-282 porque deja de cumplir sus requisitos".
  - "Cancelar" deja los tres aprobados; "Continuar" deja solo IS-182.
  - Lo mismo a desaprobado.
  - Quitar IS-182 desmarca IS-281 e IS-282.
  - Bajar del mínimo con IS-380 lo desmarca.

  Ejecuta `npm test` en verde. Commit.

## 7. Despliegue y cierre del sprint (tarea 2.8)

- [x] 7.1 Despliega el front con el procedimiento F por MCP, comprobando que los hashes subidos coinciden con los archivos locales. No se despliega el back.
- [x] 7.2 Repite en la URL pública las verificaciones de 4.4, 5.4 y 6.3 con Chrome sin interfaz (escritorio y móvil) y comprueba la demo del sprint:
  - Con IS-181 e IS-182 aprobados, IS-282 dice "Falta IS-281".
  - IS-581 resalta IS-482 e IS-582.
- [x] 7.3 Pide al usuario que pruebe en su navegador los ejemplos de HU05, HU09, HU03 y HU06 en escritorio y en móvil, con instrucciones exactas de qué hacer y qué debe ver, y espera su confirmación.
- [x] 7.4 Actualiza `docs/PROGRESO.md`:
  - HU05, HU09, HU03 y HU06 a `hecha` (solo con la confirmación del usuario), con fecha, archivos y evidencia.
  - "Sprint actual: 3".
  - Si aparece algo dudoso, anótalo en `docs/07`.
- [x] 7.5 Ejecuta `npm test` en la raíz y `openspec validate sprint-2-avance-habilitados --strict`. Haz el commit final y súbelo a GitHub.

## Workflow follow-up

- Archivar el cambio con `/openspec-archive-change` y sincronizar sus 3 specs.
- Iniciar el Sprint 3 con el prompt de `docs/06-SPRINTS.md`.
