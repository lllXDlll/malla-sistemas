# Spec Delta

## Purpose

Muestra cómo se conectan los cursos por sus prerrequisitos y, al seleccionar uno, qué cursos vienen antes y después, para que el estudiante identifique los cursos llave que pueden atrasarlo.

## ADDED Requirements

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
En la vista de escritorio, cada prerrequisito SHALL dibujarse como una línea gris de la tarjeta del prerrequisito a la del curso, calculada desde los `prerrequisitos` que entrega la API (no dibujada a mano). Las líneas SHALL recalcularse al cambiar el tamaño de la ventana.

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

### Requirement: Quitar la selección
Al cerrar el detalle (Esc o Cerrar) SHALL quitarse la selección y la malla SHALL volver a verse sin resaltado ni atenuación.

#### Scenario: Cerrar el detalle
- **WHEN** IS-581 está seleccionado y el usuario pulsa Esc
- **THEN** el panel se cierra, ninguna tarjeta está resaltada ni atenuada y el foco vuelve a la tarjeta de IS-581
