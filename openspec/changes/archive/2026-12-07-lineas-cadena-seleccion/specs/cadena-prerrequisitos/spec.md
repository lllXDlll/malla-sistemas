# Spec Delta: cadena-prerrequisitos

## ADDED Requirements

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
