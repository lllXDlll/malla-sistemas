# 03. Datos

Fuente: malla oficial del Plan 2018 Reajustado, actualizada al 10 de agosto de 2026 (detalle y verificación en `docs/MALLA_REQUISITOS_Y_CONEXIONES.md`). Este documento define el esquema y los datos. Tú escribes las migraciones y el seed a partir de estas tablas.

**NUNCA** agregues ni cambies cursos, créditos o prerrequisitos sin que el usuario lo confirme. Cualquier dato nuevo se anota antes en `docs/07-PENDIENTES.md`.

## 1. Archivos que debes crear

| Archivo | Contenido | Módulo dueño | Sprint |
| --- | --- | --- | --- |
| `back/migrations/0001_catalogo.sql` | Tablas `cursos`, `prerrequisitos`, `requisitos_grado` y un índice sobre `prerrequisitos.requiere` | catalogo | 1 |
| `back/migrations/0002_cuentas.sql` | Tablas `usuarios`, `sesiones` y un índice sobre `sesiones.usuario_id` | cuentas | 3 |
| `back/migrations/0003_progreso.sql` | Tabla `progreso` | progreso | 3 |
| `back/seed/plan_2018.sql` | Requisitos de grado (sección 4), 62 cursos (sección 5) y 33 prerrequisitos (sección 6) | catalogo | 1 |

Reglas:

- Si en `back/migrations/` o `back/seed/` hay versiones anteriores de estos archivos, reemplázalas: se reescriben desde este documento.
- Las migraciones se aplican por MCP con el procedimiento M de `docs/01-ARQUITECTURA.md` sección 6, que registra en la tabla `d1_migrations` cuáles ya se aplicaron.
- Toda tabla e índice se crea solo si no existe.
- El seed usa inserciones que ignoran filas ya existentes, para poder ejecutarlo varias veces sin duplicar ni fallar.
- Para cambiar el esquema después de aplicarlo en remoto, crea una migración nueva (`0004_...`). **NUNCA** edites una migración ya aplicada.
- Antes de dar por buena una migración o el seed, ejecuta el procedimiento M dos veces y comprueba los conteos de la sección 7. No hay base local: se trabaja sobre la base D1 de la cuenta.

## 2. Esquema

### `cursos` (módulo catalogo)

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `codigo` | TEXT | Clave primaria. Formato: 2 letras mayúsculas, guion, 3 dígitos |
| `nombre` | TEXT | Obligatorio, no vacío |
| `creditos` | INTEGER | Obligatorio, mayor que 0 |
| `ht`, `hp`, `hl` | INTEGER | Obligatorios, mayores o iguales a 0 |
| `serie` | INTEGER | Obligatorio, uno de 100, 200, 300, 400, 500 |
| `semestre` | INTEGER | Obligatorio, entre 1 y 10 |
| `tipo` | TEXT | Obligatorio, uno de `general`, `especifico`, `especialidad` |
| `electivo` | INTEGER | 0 o 1, por defecto 0 |
| `no_exonerable` | INTEGER | 0 o 1, por defecto 0 |
| `creditos_minimos` | INTEGER | Mayor o igual a 0, por defecto 0 |

### `prerrequisitos` (módulo catalogo)

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `curso` | TEXT | Obligatorio, clave foránea a `cursos.codigo` |
| `requiere` | TEXT | Obligatorio, clave foránea a `cursos.codigo` |

Clave primaria compuesta (`curso`, `requiere`). Un curso no puede requerirse a sí mismo.

### `requisitos_grado` (módulo catalogo)

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `categoria` | TEXT | Clave primaria, uno de `obligatorias`, `electivas`, `idioma` |
| `cantidad` | INTEGER | Obligatorio, mayor que 0 |
| `creditos` | INTEGER | Obligatorio, mayor que 0 |

### `usuarios` (módulo cuentas)

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `id` | TEXT | Clave primaria, UUID generado por el Worker |
| `nombre` | TEXT | Obligatorio, de 1 a 100 caracteres |
| `email` | TEXT | Obligatorio, único sin distinguir mayúsculas |
| `password_hash` | TEXT | Obligatorio. Hash PBKDF2-SHA256 en base64 |
| `password_salt` | TEXT | Obligatorio. 16 bytes aleatorios en base64 |
| `intentos_fallidos` | INTEGER | Obligatorio, por defecto 0 |
| `bloqueado_hasta` | TEXT | Fecha ISO 8601 en UTC, o vacío |
| `creado_en` | TEXT | Fecha ISO 8601 en UTC, por defecto el momento de inserción |

### `sesiones` (módulo cuentas)

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `token_hash` | TEXT | Clave primaria. SHA-256 del token de la cookie, en hexadecimal |
| `usuario_id` | TEXT | Obligatorio, clave foránea a `usuarios.id`, se borra en cascada con el usuario |
| `expira_en` | TEXT | Obligatorio, fecha ISO 8601 en UTC |

### `progreso` (módulo progreso)

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `usuario_id` | TEXT | Obligatorio, clave foránea a `usuarios.id`, se borra en cascada |
| `curso_codigo` | TEXT | Obligatorio, clave foránea a `cursos.codigo` |
| `estado` | TEXT | Obligatorio, `aprobado` o `desaprobado` |
| `actualizado_en` | TEXT | Obligatorio, fecha ISO 8601 en UTC, por defecto el momento del cambio |

Clave primaria compuesta (`usuario_id`, `curso_codigo`). Un curso pendiente no tiene fila: volver a pendiente borra la fila.

## 3. Convenciones entre SQL y JSON

| Columna SQL | Campo JSON | Conversión |
| --- | --- | --- |
| `codigo`, `nombre`, `creditos`, `ht`, `hp`, `hl`, `serie`, `semestre`, `tipo` | igual | ninguna |
| `electivo` | `electivo` | `0/1` a `false/true` |
| `no_exonerable` | `noExonerable` | `0/1` a `false/true` |
| `creditos_minimos` | `creditosMinimos` | ninguna |
| filas de `prerrequisitos` | `prerrequisitos` | arreglo de códigos ordenado |

La conversión se hace en el repositorio D1 del módulo `catalogo` (capa `infrastructure`).

## 4. Requisitos de grado

| categoria | cantidad | creditos |
| --- | --- | --- |
| obligatorias | 56 | 202 |
| electivas | 3 | 9 |
| idioma | 1 | 6 |

Total para el bachillerato: 202 + 9 + 6 = 217 créditos, igual al PDF oficial. El inglés (nivel B1) se acredita en el Instituto de Idiomas: no es un curso de la malla, se marca con una casilla (ver HU07). Los 5 eventos académicos, el servicio social y la sustentación de la tesis no se controlan en esta aplicación.

## 5. Cursos (62)

Fuente: `docs/MALLA_REQUISITOS_Y_CONEXIONES.md` (Plan 2018 Reajustado, actualizado al 10 de agosto de 2026). `semestre` es la columna de la malla (1 a 10). `serie` se deriva: semestres 1-2 = 100, 3-4 = 200, 5-6 = 300, 7-8 = 400, 9-10 = 500. Los electivos aparecen en los semestres 8 a 10, pero se pueden llevar cuando se cumple su mínimo de créditos. El plan no tiene cursos extracurriculares.

| Código | Nombre | Cr. | HT | HP | HL | Sem. | Tipo | Electivo | No exon. | Mín. créditos |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LE-181 | Comunicación oral y escrita | 3 | 2 | 2 | 0 | 1 | general |  |  |  |
| MD-181 | Metodología del trabajo universitario | 3 | 2 | 2 | 0 | 1 | general |  |  |  |
| BI-181 | Ciencias naturales y medio ambiente | 5 | 4 | 2 | 0 | 1 | general |  |  |  |
| MA-181 | Matemática básica | 5 | 4 | 2 | 0 | 1 | general |  |  |  |
| FI-181 | Filosofía | 3 | 2 | 2 | 0 | 1 | general |  |  |  |
| IS-181 | Fundamentos de sistemas de información | 3 | 2 | 0 | 2 | 1 | especifico |  |  |  |
| LE-182 | Comprensión y producción de textos | 4 | 2 | 4 | 0 | 2 | general |  |  |  |
| CS-182 | Sociedad y cultura | 3 | 2 | 2 | 0 | 2 | general |  |  |  |
| HI-182 | Realidad nacional y mundial | 3 | 2 | 2 | 0 | 2 | general |  |  |  |
| AD-182 | Liderazgo y gestión | 3 | 2 | 2 | 0 | 2 | general |  |  |  |
| PS-182 | Psicología y desarrollo humano | 3 | 2 | 2 | 0 | 2 | general |  |  |  |
| IS-182 | Algoritmos y solución de problemas | 4 | 2 | 2 | 2 | 2 | especifico |  |  |  |
| MA-281 | Cálculo I | 4 | 3 | 2 | 0 | 3 | especifico |  |  |  |
| FS-281 | Física I | 4 | 3 | 0 | 2 | 3 | especifico |  |  |  |
| IS-281 | Estructuras de datos fundamentales y algoritmos | 3 | 2 | 0 | 2 | 3 | especifico |  |  |  |
| IS-283 | Teoría general de sistemas | 3 | 2 | 2 | 0 | 3 | especifico |  |  |  |
| AD-285 | Seminario y gestión empresarial | 4 | 3 | 2 | 0 | 3 | especialidad |  |  |  |
| MA-283 | Álgebra lineal | 3 | 2 | 2 | 0 | 3 | especifico |  |  |  |
| MA-282 | Cálculo II | 4 | 3 | 2 | 0 | 4 | especifico |  |  |  |
| FS-282 | Física II | 4 | 3 | 0 | 2 | 4 | especifico |  |  |  |
| IS-282 | Programación orientada a objetos | 4 | 2 | 2 | 2 | 4 | especifico |  |  |  |
| ES-282 | Estadística y probabilidades | 4 | 2 | 2 | 2 | 4 | especifico |  |  |  |
| IS-286 | Modelado y análisis de software | 4 | 2 | 2 | 2 | 4 | especialidad |  |  |  |
| MA-284 | Matemática discreta | 2 | 2 | 1 | 0 | 4 | especifico |  |  |  |
| IS-385 | Métodos numéricos | 4 | 2 | 2 | 2 | 5 | especifico |  |  |  |
| IS-381 | Modelamiento de datos | 4 | 2 | 2 | 2 | 5 | especialidad |  |  |  |
| IS-383 | Sistemas eléctricos y electrónicos | 4 | 2 | 2 | 2 | 5 | especifico |  |  |  |
| IS-389 | Gestión de procesos de negocios | 3 | 2 | 0 | 2 | 5 | especialidad |  |  |  |
| IS-387 | Diseño de software | 4 | 2 | 2 | 2 | 5 | especialidad |  |  |  |
| ES-381 | Estadística aplicada | 3 | 2 | 0 | 2 | 5 | especialidad |  |  |  |
| IS-382 | Gestión de entornos de bases de datos | 4 | 2 | 0 | 4 | 6 | especialidad |  |  |  |
| IS-384 | Sistemas digitales y arquitectura de computadores | 4 | 2 | 2 | 2 | 6 | especifico |  |  |  |
| IS-380 | Sistemas operativos | 4 | 3 | 0 | 2 | 6 | especialidad |  |  | 63 |
| IS-386 | Innovación tecnológica, creatividad y emprendimiento | 3 | 2 | 0 | 2 | 6 | especifico |  |  | 63 |
| IS-388 | Construcción y evolución de software | 4 | 2 | 0 | 4 | 6 | especialidad |  |  |  |
| IS-483 | Gestión de datos e información | 4 | 3 | 0 | 2 | 7 | especialidad |  |  |  |
| DE-481 | Derecho informático | 2 | 2 | 0 | 0 | 7 | especialidad |  |  |  |
| IS-485 | Redes de datos | 4 | 3 | 0 | 2 | 7 | especialidad |  |  |  |
| IS-487 | Gestión de riesgos y seguridad de TI | 4 | 3 | 0 | 2 | 7 | especialidad |  |  | 85 |
| IS-481 | Metodología de la investigación científica | 4 | 3 | 2 | 0 | 7 | especifico |  |  |  |
| IS-489 | Pruebas y aseguramiento de calidad de software | 3 | 2 | 0 | 2 | 7 | especialidad |  |  |  |
| IS-480 | Servicio social universitario | 3 | 0 | 6 | 0 | 8 | especialidad |  | sí |  |
| IS-482 | Seminario de tesis I | 4 | 2 | 0 | 4 | 8 | especifico |  | sí |  |
| IS-484 | Inteligencia artificial I | 4 | 3 | 0 | 2 | 8 | especialidad |  |  |  |
| IS-486 | Telecomunicaciones | 4 | 3 | 0 | 2 | 8 | especialidad |  |  |  |
| IS-488 | Arquitectura de software | 4 | 3 | 0 | 2 | 8 | especialidad |  |  |  |
| IS-882 | Desarrollo web | 3 | 2 | 0 | 2 | 8 | especialidad | sí |  | 126 |
| IS-884 | Informática forense | 3 | 2 | 0 | 2 | 8 | especialidad | sí |  | 126 |
| IS-583 | Inteligencia artificial II | 4 | 3 | 0 | 2 | 9 | especialidad |  |  |  |
| IS-581 | Seminario de tesis II | 3 | 2 | 0 | 2 | 9 | especifico |  | sí |  |
| IS-589 | Prácticas preprofesionales | 3 | 0 | 6 | 0 | 9 | especialidad |  | sí | 160 |
| IS-587 | Computación paralela y distribuida | 4 | 3 | 0 | 2 | 9 | especialidad |  |  | 150 |
| IS-585 | Gestión de proyectos de software | 4 | 3 | 0 | 2 | 9 | especialidad |  |  |  |
| IS-883 | Programación de móviles | 3 | 2 | 0 | 2 | 9 | especialidad | sí |  | 126 |
| IS-885 | Big data | 3 | 2 | 0 | 2 | 9 | especialidad | sí |  | 126 |
| IS-580 | Auditoría y control de TI | 3 | 2 | 0 | 2 | 10 | especialidad |  |  |  |
| IS-582 | Trabajo de investigación | 3 | 2 | 0 | 2 | 10 | especifico |  | sí | 63 |
| IS-588 | Internet de las cosas | 4 | 3 | 0 | 2 | 10 | especialidad |  |  | 147 |
| IS-586 | Transformación digital | 4 | 3 | 0 | 2 | 10 | especialidad |  |  | 147 |
| IS-584 | Comercio electrónico | 4 | 3 | 0 | 2 | 10 | especialidad |  |  | 147 |
| IS-886 | Marketing empresarial | 3 | 2 | 0 | 2 | 10 | especialidad | sí |  | 126 |
| IS-888 | Formulación y evaluación de proyectos de inversión en TICs | 3 | 2 | 0 | 2 | 10 | especialidad | sí |  | 126 |

Los no exonerables aparecen en rojo en la malla, así que su área se asignó para que cuadre el resumen por áreas del PDF: IS-482, IS-581 e IS-582 como `especifico`; IS-480 e IS-589 como `especialidad`.

## 6. Prerrequisitos (33)

Una fila por flecha del diagrama oficial. Se exigen todos los prerrequisitos de un curso.

| Curso | Requiere |
| --- | --- |
| LE-182 | LE-181 |
| MA-281 | MA-181 |
| FS-281 | MA-181 |
| IS-281 | IS-182 |
| IS-283 | IS-181 |
| MA-282 | MA-281 |
| FS-282 | FS-281 |
| IS-282 | IS-281 |
| ES-282 | MA-181 |
| IS-286 | IS-281 |
| MA-284 | MA-283 |
| IS-385 | MA-282 |
| IS-381 | IS-281 |
| IS-383 | FS-282 |
| IS-389 | IS-283 |
| IS-387 | IS-286 |
| ES-381 | ES-282 |
| IS-382 | IS-381 |
| IS-384 | IS-383 |
| IS-388 | IS-387 |
| IS-483 | IS-382 |
| IS-485 | IS-380 |
| IS-481 | ES-282 |
| IS-489 | IS-388 |
| IS-482 | IS-481 |
| IS-484 | IS-483 |
| IS-486 | IS-485 |
| IS-488 | IS-388 |
| IS-583 | IS-484 |
| IS-581 | IS-482 |
| IS-585 | IS-388 |
| IS-580 | IS-487 |
| IS-582 | IS-581 |

Los mínimos de créditos están en la columna "Mín. créditos" de la sección 5 (IS-582 exige IS-581 y además 63 créditos).

## 7. Valores esperados para verificar por MCP

Consulta de lectura: cuenta los cursos y suma sus créditos agrupando por `tipo` y `electivo`, ordenado por ambos.

| tipo | electivo | cursos | creditos |
| --- | --- | --- | --- |
| especialidad | 0 | 26 | 96 |
| especialidad | 1 | 6 | 18 |
| especifico | 0 | 20 | 71 |
| general | 0 | 10 | 35 |

Otras comprobaciones:

| Qué consultar | Esperado |
| --- | --- |
| Total de filas en `cursos` | 62 |
| Total de filas en `prerrequisitos` | 33 |
| Prerrequisitos de IS-582 | IS-581 |
| Prerrequisitos de IS-482 | IS-481 |
| Suma de créditos de cursos no electivos | 202 |
| Total de filas en `requisitos_grado` | 3 |
