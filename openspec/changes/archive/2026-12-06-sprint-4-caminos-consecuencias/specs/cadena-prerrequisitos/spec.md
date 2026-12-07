# Spec Delta

## MODIFIED Requirements

### Requirement: Líneas de prerrequisitos
En la vista de escritorio, cada prerrequisito SHALL dibujarse como una línea gris de la tarjeta del prerrequisito a la del curso, calculada desde los `prerrequisitos` que entrega la API (no dibujada a mano), salvo cuando se pinta por consecuencias. Las líneas SHALL recalcularse al cambiar el tamaño de la ventana.

#### Scenario: Una línea por prerrequisito
- **WHEN** se carga la malla en escritorio
- **THEN** hay 33 líneas, una por cada prerrequisito del plan

#### Scenario: Cambio de tamaño
- **WHEN** el usuario cambia el ancho de la ventana
- **THEN** las líneas vuelven a unir los bordes de las tarjetas correctas

## ADDED Requirements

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
