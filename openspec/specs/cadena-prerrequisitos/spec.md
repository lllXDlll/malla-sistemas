# cadena-prerrequisitos Specification

## Purpose

Muestra cómo se conectan los cursos por sus prerrequisitos y, al seleccionar uno, qué cursos vienen antes y después, para que el estudiante identifique los cursos llave que pueden atrasarlo.

## Requirements

### Requirement: Dependientes de un curso
Los dependientes de un curso SHALL ser todos los cursos que lo tienen como prerrequisito, directa o indirectamente, ordenados por semestre y luego por código. Solo cuentan los prerrequisitos, no los mínimos de créditos (R8).

#### Scenario: Cadena de dos niveles
- **WHEN** se piden los dependientes de IS-482
- **THEN** el resultado es `['IS-581', 'IS-582']` (D11)

#### Scenario: Otra cadena
- **WHEN** se piden los dependientes de IS-182
- **THEN** el resultado es `['IS-281', 'IS-282']` (D12)

### Requirement: Antecesores de un curso
Los antecesores de un curso SHALL ser todos los cursos que son su prerrequisito, directa o indirectamente, ordenados por semestre y luego por código (R16).

#### Scenario: Cadena hacia atrás
- **WHEN** se piden los antecesores de IS-582
- **THEN** el resultado es `['IS-482', 'IS-581']` (D24)

#### Scenario: Curso sin prerrequisitos
- **WHEN** se piden los antecesores de IS-182
- **THEN** el resultado es `[]` (D25)

### Requirement: Líneas de prerrequisitos
En la vista de escritorio, cada prerrequisito SHALL dibujarse como una línea gris de la tarjeta del prerrequisito a la del curso, calculada desde los `prerrequisitos` que entrega la API (no dibujada a mano), salvo cuando se pinta por consecuencias. Las líneas SHALL recalcularse al cambiar el tamaño de la ventana.

#### Scenario: Una línea por prerrequisito
- **WHEN** se carga la malla en escritorio
- **THEN** hay 33 líneas, una por cada prerrequisito del plan

#### Scenario: Cambio de tamaño
- **WHEN** el usuario cambia el ancho de la ventana
- **THEN** las líneas vuelven a unir los bordes de las tarjetas correctas

### Requirement: Resaltar la cadena del curso seleccionado
Al hacer clic en una tarjeta, el curso SHALL quedar seleccionado; él, sus antecesores, sus dependientes y las líneas entre ellos SHALL resaltarse, y el resto de las tarjetas y líneas SHALL atenuarse. El resaltado SHALL tener también una indicación en texto para lectores de pantalla.

#### Scenario: Seleccionar IS-581
- **WHEN** el usuario hace clic en IS-581
- **THEN** se abre su detalle y quedan resaltados MA-181, ES-282, IS-481 e IS-482 (antes) e IS-582 (después), con el resto atenuado

### Requirement: Líneas fuera de la cadena seleccionada
Mientras hay un curso seleccionado, solo las líneas que unen dos cursos de su cadena SHALL verse resaltadas. Las demás SHALL verse atenuadas, aunque por consecuencias fueran verdes o rojas. Una línea de la cadena SHALL conservar su color de consecuencias y, si no tiene ninguno, el color de la cadena.

#### Scenario: Seleccionar un curso con avance
- **WHEN** los cursos de los semestres 1 a 4 están aprobados y el usuario hace clic en IS-581
- **THEN** solo las líneas entre MA-181, ES-282, IS-481, IS-482, IS-581 e IS-582 se ven resaltadas
- **AND** las líneas de esa cadena que salen de un aprobado siguen verdes
- **AND** las demás líneas que salen de un aprobado, como LE-181→LE-182, se ven atenuadas

#### Scenario: Seleccionar un electivo sin prerrequisitos
- **WHEN** hay cursos aprobados y el usuario hace clic en el electivo IS-882
- **THEN** ninguna línea se ve resaltada ni verde: todas se ven atenuadas

#### Scenario: Quitar la selección devuelve los colores
- **WHEN** con cursos aprobados el usuario selecciona IS-882 y luego cierra el detalle
- **THEN** las líneas que salen de los aprobados vuelven a verse verdes

### Requirement: Quitar la selección
Al cerrar el detalle (Esc o Cerrar) SHALL quitarse la selección y la malla SHALL volver a verse sin resaltado ni atenuación.

#### Scenario: Cerrar el detalle
- **WHEN** IS-581 está seleccionado y el usuario pulsa Esc
- **THEN** el panel se cierra, ninguna tarjeta está resaltada ni atenuada y el foco vuelve a la tarjeta de IS-581

### Requirement: Colores de las líneas por consecuencias
Las líneas SHALL pintarse por consecuencias (ver `consecuencias-cambio`): roja discontinua si su curso de llegada queda bloqueado por un desaprobado o por una simulación; verde continua gruesa si llega a un curso que se acaba de habilitar; y verde continua si sale de un curso aprobado, de forma permanente. El rojo gana sobre el verde. El resto de las líneas sigue gris.

#### Scenario: Líneas verdes al aprobar
- **WHEN** sin avance, el usuario aprueba IS-182
- **THEN** la línea IS-182→IS-281 es verde continua gruesa y la línea IS-281→IS-282 sigue gris

#### Scenario: Líneas de los aprobados
- **WHEN** IS-181 e IS-182 están aprobados y no hay verde pasajero
- **THEN** las líneas que salen de IS-181 y de IS-182 son verdes continuas y el resto sigue gris

#### Scenario: Líneas rojas al desaprobar
- **WHEN** IS-482 está desaprobado
- **THEN** las líneas IS-482→IS-581 e IS-581→IS-582 son rojas discontinuas
