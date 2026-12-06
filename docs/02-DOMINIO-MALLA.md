# 02. Dominio de la malla

Reglas de negocio exactas. Se implementan como funciones puras en `front/public/js/dominio/` y se prueban con `node --test` en `front/test/dominio/`. Si una regla no está aquí, no la inventes: pregunta.

## 1. Datos de entrada

### Curso (como llega de `GET /api/cursos`)

| Campo | Tipo | Ejemplo | Notas |
| --- | --- | --- | --- |
| `codigo` | texto | `IS-281` | Formato: 2 letras, guion, 3 dígitos |
| `nombre` | texto | Estructura de datos fundamentales y algoritmos | |
| `creditos` | entero | 3 | Mayor que 0 |
| `ht`, `hp`, `hl` | enteros | 2, 0, 3 | Horas teóricas, prácticas y de laboratorio |
| `serie` | entero | 200 | 100, 200, 300, 400 o 500 |
| `semestre` | entero | 3 | 1 a 10, posición en la malla |
| `tipo` | texto | `especifico` | `general`, `especifico` o `especialidad` |
| `electivo` | booleano | false | |
| `noExonerable` | booleano | false | |
| `creditosMinimos` | entero | 0 | Créditos aprobados necesarios para llevarlo |
| `prerrequisitos` | lista de códigos | IS-182 | Se exigen todos |

### Estados del estudiante

Un diccionario de código de curso a estado. Los valores posibles son `aprobado` y `desaprobado`. Un curso pendiente no aparece en el diccionario.

Ejemplo: IS-181 aprobado y FI-181 desaprobado; todo lo demás, pendiente.

### Orden de cualquier lista de cursos que devuelva el dominio

Por `semestre` ascendente y luego por `codigo` ascendente.

## 2. Reglas

| ID | Regla |
| --- | --- |
| R1 | **Créditos aprobados** = suma de `creditos` de los cursos con estado `aprobado`. Los desaprobados no suman. El inglés acreditado no es un curso y no suma aquí ni a los mínimos de créditos: solo cuenta en la barra de idioma (R12), que el usuario marca a mano (P04). |
| R2 | Un curso **aprobado** tiene situación `aprobado` y no se evalúa más. |
| R3 | Un curso no aprobado tiene un motivo `{ tipo: 'prerrequisito', curso }` por cada prerrequisito que no esté aprobado. |
| R4 | Si `creditosMinimos > créditos aprobados`, agrega `{ tipo: 'creditos', minimo, faltan }` con `faltan = minimo - aprobados`. |
| R5 | Sin motivos, la situación es `habilitado`; con al menos uno, `bloqueado`. Pueden coexistir motivos de los dos tipos. |
| R6 | Un curso desaprobado se evalúa igual que uno pendiente (puede volver a llevarse) y además lleva `desaprobado: true`. |
| R7 | **Electivos**: si ya hay 3 o más electivos aprobados, los electivos no aprobados llevan `opcional: true`. |
| R8 | **Dependientes** de un curso = todos los cursos que lo tienen como prerrequisito, directa o indirectamente. Solo cuentan las flechas de prerrequisitos, no los mínimos de créditos. |
| R9 | **Al aprobar** un curso X: `seHabilitan` = cursos que pasan de `bloqueado` a `habilitado` al marcar X como aprobado. `caminoAbierto` = dependientes de X que no están aprobados ni en `seHabilitan`. `porCreditos` = cursos de `seHabilitan` que no son dependientes de X (se abrieron por llegar al mínimo de créditos). |
| R10 | **Al desaprobar** un curso X: `bloqueados` = dependientes de X; `creditos` = suma de sus créditos. Es igual en simulación y en un cambio real. |
| R11 | **Carga del semestre**: `total` = suma de créditos de la selección. `maximo` = 26 si `invicto`, si no 22. Error si `total > maximo`. Aviso si `total < 12`. Error por cada curso seleccionado que no esté `habilitado`. Error `mas_de_un_electivo` si la selección tiene más de un curso electivo (P16). |
| R12 | **Avance hacia el grado** (valores de `GET /api/requisitos`): obligatorias = cursos no electivos aprobados; electivas = electivos aprobados; idioma = 6 créditos si `ingles` es `true`. Una categoría está completa si alcanza su cantidad y sus créditos. |
| R13 | **Marcar un curso**: solo se puede marcar como `aprobado` o `desaprobado` un curso que no esté `bloqueado`, es decir, con todos sus prerrequisitos aprobados y su mínimo de créditos alcanzado. Un curso bloqueado no cambia de estado. Pasarlo a pendiente siempre está permitido. |
| R14 | **Coherencia del avance**: cuando un curso sale de `aprobado` (a pendiente o a desaprobado), se recalcula qué cursos marcados siguen cumpliendo sus requisitos. Se parte de un conjunto vacío y se agrega cada curso aprobado cuyos prerrequisitos ya estén en el conjunto y cuyo mínimo se cubra con los créditos del conjunto (R1). Se repite hasta que no entre ninguno más. Un curso desaprobado se conserva si sus requisitos se cumplen con ese conjunto. Todo curso marcado que no se conserve pasa a pendiente. Así un curso nunca cuenta para su propio mínimo, y se cubren prerrequisitos, mínimos de créditos y cadenas indirectas. |
| R15 | **Aprobar un semestre completo**: se permite solo si el semestre tiene al menos un curso sin aprobar y todos sus cursos sin aprobar están `habilitado`. |
| R16 | **Antecesores** de un curso = todos los cursos que son su prerrequisito, directa o indirectamente. |

## 3. Funciones que debe tener el dominio

Usa estos nombres y archivos. Todas son puras: reciben datos y devuelven datos, sin tocar el DOM, la red ni el almacenamiento.

| Archivo | Función | Recibe | Devuelve | Reglas |
| --- | --- | --- | --- | --- |
| `elegibilidad.js` | `creditosAprobados` | cursos, estados | número | R1 |
| `elegibilidad.js` | `evaluarCurso` | un curso, índice de cursos por código, estados, créditos aprobados | evaluación (ver abajo) | R2 a R7 |
| `elegibilidad.js` | `evaluarMalla` | cursos, estados | evaluación de cada curso, indexada por código | R1 a R7 |
| `caminos.js` | `dependientes` | cursos, código | lista ordenada de códigos | R8 |
| `caminos.js` | `antecesores` | cursos, código | lista ordenada de códigos | R16 (HU03) |
| `coherencia.js` | `aplicarCambio` | cursos, estados, código, nuevo estado (`aprobado`, `desaprobado` o `pendiente`) | `permitido`, `motivos`, `estados` (diccionario nuevo), `desmarcados` (lista ordenada) | R13, R14 (HU05, HU06) |
| `coherencia.js` | `semestreAprobable` | cursos, estados, semestre | booleano | R15 (HU05) |
| `coherencia.js` | `normalizarEstados` | cursos, estados | `estados` (diccionario nuevo sin códigos desconocidos ni valores no válidos, con la regla R14 aplicada), `desmarcados` (lista ordenada de cursos válidos que pasaron a pendiente) | R14 (HU05: avance guardado del invitado) |
| `caminos.js` | `caminosAlAprobar` | cursos, estados, código | `seHabilitan`, `caminoAbierto`, `porCreditos`, `aristas` | R9 |
| `caminos.js` | `consecuenciasAlDesaprobar` | cursos, código | `bloqueados`, `creditos`, `aristas` | R10 |
| `carga.js` | `validarCarga` | cursos, estados, selección de códigos, opción `invicto` | `total`, `maximo`, `errores`, `avisos`, `noExonerables` | R11 |
| `avance-grado.js` | `avanceGrado` | cursos, estados, requisitos de grado, opción `ingles` | una fila por categoría | R12 |

### Evaluación de un curso

| Campo | Valores |
| --- | --- |
| `codigo` | código del curso |
| `situacion` | `aprobado`, `habilitado` o `bloqueado` |
| `desaprobado` | verdadero si su estado es desaprobado |
| `opcional` | verdadero si es electivo y ya hay 3 electivos aprobados |
| `motivos` | lista vacía o con motivos |

### Resultado de `aplicarCambio`

| Caso | `permitido` | `motivos` | `estados` | `desmarcados` |
| --- | --- | --- | --- | --- |
| Curso bloqueado y nuevo estado `aprobado` o `desaprobado` | `false` | motivos del bloqueo (R3, R4) | sin cambios | vacía |
| Cualquier otro | `true` | vacía | con el cambio y la regla R14 aplicada | cursos que pasaron a pendiente por R14, sin incluir el propio curso |

No modifica el diccionario recibido: devuelve uno nuevo.

### Motivos, errores y avisos

| Clase | Tipo | Campos |
| --- | --- | --- |
| Motivo | `prerrequisito` | `curso` (el que falta) |
| Motivo | `creditos` | `minimo`, `faltan` |
| Error de carga | `excede_maximo` | `total`, `maximo` |
| Error de carga | `no_habilitado` | `curso` |
| Error de carga | `mas_de_un_electivo` | `cursos` (los electivos de la selección, en orden de código) |
| Aviso de carga | `bajo_minimo` | `total`, `minimo` (siempre 12) |

### Fila de avance hacia el grado

Campos: `categoria`, `cantidad`, `cantidadRequerida`, `creditos`, `creditosRequeridos`, `completo`.

### Aristas

Cada arista es un par desde (prerrequisito) hacia (curso). Incluye toda arista cuyos dos extremos estén en el conjunto afectado: al aprobar, el curso aprobado más `seHabilitan` más `caminoAbierto`; al desaprobar, el curso desaprobado más `bloqueados`. La UI usa las aristas para pintar las líneas.

## 4. Catálogo de prueba

Crea con estos datos el archivo de apoyo `front/test/dominio/catalogo-prueba.js`. Los cursos `ZZ-*` son ficticios y solo sirven para fijar créditos aprobados. Campos omitidos: `ht`, `hp`, `hl`, `serie`, `nombre` (agrégalos con cualquier valor válido).

| codigo | creditos | semestre | tipo | electivo | noExonerable | creditosMinimos | prerrequisitos |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ZZ-001 | 1 | 1 | especifico | no | no | 0 | |
| ZZ-002 | 2 | 1 | especifico | no | no | 0 | |
| ZZ-061 | 61 | 1 | especifico | no | no | 0 | |
| ZZ-125 | 125 | 1 | especifico | no | no | 0 | |
| ZZ-003 | 3 | 1 | especifico | no | no | 0 | |
| LE-181 | 3 | 1 | general | no | no | 0 | |
| MA-181 | 5 | 1 | general | no | no | 0 | |
| FI-181 | 3 | 1 | general | no | no | 0 | |
| IS-181 | 3 | 1 | especifico | no | no | 0 | |
| IS-182 | 4 | 2 | especifico | no | no | 0 | |
| IS-281 | 3 | 3 | especifico | no | no | 0 | IS-182 |
| IS-283 | 3 | 3 | especifico | no | no | 0 | IS-181 |
| IS-282 | 4 | 4 | especifico | no | no | 0 | IS-281 |
| IS-380 | 4 | 6 | especialidad | no | no | 63 | |
| IS-386 | 3 | 6 | especifico | no | no | 63 | |
| IS-482 | 4 | 8 | especifico | no | sí | 0 | |
| IS-882 | 3 | 8 | especialidad | sí | no | 126 | |
| IS-884 | 3 | 8 | especialidad | sí | no | 126 | |
| IS-581 | 3 | 9 | especifico | no | sí | 0 | IS-482 |
| IS-883 | 3 | 9 | especialidad | sí | no | 126 | |
| IS-885 | 3 | 9 | especialidad | sí | no | 126 | |
| IS-582 | 3 | 10 | especifico | no | sí | 0 | IS-581 |

## 5. Casos de prueba obligatorios

Cada fila es una prueba. El resultado debe coincidir exactamente, incluido el orden.

| ID | Función | Entrada | Resultado esperado | Historia |
| --- | --- | --- | --- | --- |
| D01 | `creditosAprobados` | `{MA-181: aprobado, LE-181: aprobado}` | `8` | HU05 |
| D02 | `creditosAprobados` | D01 + `{FI-181: desaprobado}` | `8` | HU05 |
| D03 | `creditosAprobados` | `{}` | `0` | HU05 |
| D04 | `evaluarMalla` | `{IS-181: aprobado, IS-182: aprobado}` | IS-281 `habilitado`; IS-283 `habilitado`; IS-282 `bloqueado` con motivos `[{tipo:'prerrequisito', curso:'IS-281'}]` | HU09 |
| D05 | `evaluarMalla` | `{ZZ-061: aprobado, ZZ-001: aprobado}` (62) | IS-380 `bloqueado` con `[{tipo:'creditos', minimo:63, faltan:1}]` | HU09 |
| D06 | `evaluarMalla` | `{ZZ-061: aprobado, ZZ-002: aprobado}` (63) | IS-380 `habilitado`, IS-386 `habilitado` | HU09 |
| D07 | `evaluarMalla` | `{}` | IS-282 `bloqueado` con exactamente un motivo `{prerrequisito, IS-281}` | HU09 |
| D08 | `evaluarMalla` | `{FI-181: desaprobado}` | FI-181 `habilitado`, `desaprobado: true` | HU05 |
| D09 | `evaluarMalla` | `{ZZ-125: aprobado}` (125) | IS-882 `bloqueado` con `[{tipo:'creditos', minimo:126, faltan:1}]` | HU11 |
| D10 | `evaluarMalla` | `{ZZ-125, ZZ-001, IS-882, IS-884, IS-883: aprobado}` | IS-885 `habilitado` con `opcional: true` | HU11 |
| D11 | `dependientes` | `IS-482` | `['IS-581', 'IS-582']` | HU03, HU22 |
| D12 | `dependientes` | `IS-182` | `['IS-281', 'IS-282']` | HU03 |
| D13 | `aplicarCambio` | `{IS-182, IS-281, IS-282: aprobado}`, `IS-281` → `pendiente` | `permitido: true`, `estados: {IS-182: aprobado}`, `desmarcados: ['IS-282']` | HU06 |
| D14 | `caminosAlAprobar` | `{}`, `IS-182` | `seHabilitan: ['IS-281']`, `caminoAbierto: ['IS-282']`, `porCreditos: []`, aristas `IS-182→IS-281`, `IS-281→IS-282` | HU21 |
| D15 | `caminosAlAprobar` | `{ZZ-061: aprobado}`, `IS-181` (61 → 64) | `seHabilitan: ['IS-283', 'IS-380', 'IS-386']`, `caminoAbierto: []`, `porCreditos: ['IS-380', 'IS-386']` | HU21 |
| D16 | `consecuenciasAlDesaprobar` | `IS-482` | `bloqueados: ['IS-581', 'IS-582']`, `creditos: 6`, aristas `IS-482→IS-581`, `IS-581→IS-582` | HU22 |
| D17 | `validarCarga` | `{}`, `[LE-181, MA-181, FI-181, IS-181, IS-182, ZZ-003, ZZ-002]`, `invicto: false` | `total: 23`, `maximo: 22`, errores `[{tipo:'excede_maximo', total:23, maximo:22}]` | HU10 |
| D18 | `validarCarga` | igual que D17 con `invicto: true` | `total: 23`, `maximo: 26`, `errores: []` | HU10 |
| D19 | `validarCarga` | `{}`, `[MA-181, FI-181, IS-181]`, `invicto: false` | `total: 11`, avisos `[{tipo:'bajo_minimo', total:11, minimo:12}]` | HU10 |
| D20 | `validarCarga` | `{}`, `[IS-282]`, `invicto: false` | errores incluye `{tipo:'no_habilitado', curso:'IS-282'}` | HU10 |
| D21 | `validarCarga` | `{IS-482: aprobado, IS-581: aprobado}`, `[IS-582]` | `noExonerables: ['IS-582']` | HU12 |
| D22 | `avanceGrado` | `{ZZ-125, ZZ-001, IS-882, IS-884, IS-883: aprobado}`, requisitos de `docs/03-DATOS.md`, `ingles: false` | electivas `cantidad: 3`, `creditos: 9`, `completo: true`; idioma `creditos: 0`, `completo: false` | HU07 |
| D23 | `avanceGrado` | `{}`, `ingles: true` | idioma `creditos: 6`, `completo: true` | HU07 |
| D24 | `antecesores` | `IS-582` | `['IS-482', 'IS-581']` | HU03 |
| D25 | `antecesores` | `IS-182` | `[]` | HU03 |
| D26 | `aplicarCambio` | `{IS-182, IS-281, IS-282: aprobado}`, `IS-281` → `desaprobado` | `estados: {IS-182: aprobado, IS-281: desaprobado}`, `desmarcados: ['IS-282']` | HU06 |
| D27 | `aplicarCambio` | `{ZZ-061, ZZ-002, IS-380, IS-386: aprobado}`, `ZZ-002` → `pendiente` | `estados: {ZZ-061: aprobado}`, `desmarcados: ['IS-380', 'IS-386']` (sin ZZ-002 quedan 61 créditos y ninguno cuenta para su propio mínimo) | HU06 |
| D28 | `aplicarCambio` | `{}`, `IS-282` → `aprobado` | `permitido: false`, motivos `[{tipo:'prerrequisito', curso:'IS-281'}]`, `estados: {}` | HU05 |
| D29 | `aplicarCambio` | `{ZZ-061: aprobado}`, `IS-380` → `desaprobado` | `permitido: false`, motivos `[{tipo:'creditos', minimo:63, faltan:2}]` | HU05 |
| D30 | `aplicarCambio` | `{IS-182, IS-281: aprobado, IS-282: desaprobado}`, `IS-182` → `pendiente` | `estados: {}`, `desmarcados: ['IS-281', 'IS-282']` | HU06 |
| D31 | `semestreAprobable` | `{}`, semestre 1 | `true` | HU05 |
| D32 | `semestreAprobable` | `{}`, semestre 4 | `false` (IS-282 bloqueado) | HU05 |
| D33 | `semestreAprobable` | `{IS-182, IS-281: aprobado}`, semestre 4 | `true` | HU05 |
| D34 | `validarCarga` | `{ZZ-125, ZZ-001: aprobado}`, `[IS-884, IS-882]`, `invicto: false` | `total: 6`, errores `[{tipo:'mas_de_un_electivo', cursos:['IS-882','IS-884']}]` | HU11 |
| D35 | `normalizarEstados` | `{IS-282: aprobado, XX-999: aprobado, IS-181: 'otro'}` | `estados: {}`, `desmarcados: ['IS-282']` (XX-999 no existe e 'otro' no es un estado: se descartan sin listarse) | HU05 |
