# elegibilidad-cursos Specification

## Purpose

Calcula, a partir de los estados marcados por el estudiante, si cada curso está aprobado, habilitado o bloqueado, y muestra en la malla los motivos de cada bloqueo para que sepa qué puede llevar.

## Requirements

### Requirement: Créditos aprobados
Los créditos aprobados SHALL ser la suma de los créditos de los cursos con estado `aprobado`. Los desaprobados y los pendientes no suman (R1).

#### Scenario: Dos cursos aprobados
- **WHEN** MA-181 y LE-181 están aprobados
- **THEN** los créditos aprobados son 8 (D01)

#### Scenario: Un desaprobado no suma
- **WHEN** además FI-181 está desaprobado
- **THEN** los créditos aprobados siguen en 8 (D02)

#### Scenario: Sin avance
- **WHEN** no hay ningún curso marcado
- **THEN** los créditos aprobados son 0 (D03)

### Requirement: Situación de cada curso
Cada curso SHALL tener la situación `aprobado` si está aprobado. Si no, tiene `habilitado` cuando no tiene motivos y `bloqueado` cuando tiene al menos uno (R2, R5).

#### Scenario: Cursos que se habilitan
- **WHEN** IS-181 e IS-182 están aprobados
- **THEN** IS-281 e IS-283 están habilitados e IS-282 está bloqueado (D04)

### Requirement: Motivo por prerrequisito
Un curso no aprobado SHALL tener un motivo `{ tipo: 'prerrequisito', curso }` por cada prerrequisito que no esté aprobado (R3).

#### Scenario: Malla vacía
- **WHEN** no hay ningún curso marcado
- **THEN** IS-282 está bloqueado con exactamente un motivo `{ tipo: 'prerrequisito', curso: 'IS-281' }` (D07)

### Requirement: Motivo por mínimo de créditos
Si el mínimo de créditos de un curso no aprobado supera los créditos aprobados, SHALL tener el motivo `{ tipo: 'creditos', minimo, faltan }`, donde `faltan` es el mínimo menos los créditos aprobados (R4).

#### Scenario: Falta un crédito
- **WHEN** hay 62 créditos aprobados (ZZ-061 y ZZ-001)
- **THEN** IS-380 está bloqueado con `{ tipo: 'creditos', minimo: 63, faltan: 1 }` (D05)

#### Scenario: Mínimo alcanzado
- **WHEN** hay 63 créditos aprobados (ZZ-061 y ZZ-002)
- **THEN** IS-380 e IS-386 están habilitados (D06)

#### Scenario: Electivo con mínimo alto
- **WHEN** hay 125 créditos aprobados
- **THEN** IS-882 está bloqueado con `{ tipo: 'creditos', minimo: 126, faltan: 1 }` (D09)

### Requirement: Curso desaprobado
Un curso desaprobado SHALL evaluarse igual que uno pendiente y además llevar la marca `desaprobado` (R6).

#### Scenario: Volver a llevar
- **WHEN** FI-181 está desaprobado
- **THEN** FI-181 está habilitado y marcado como desaprobado (D08)

### Requirement: Electivos opcionales
Si ya hay 3 o más electivos aprobados, los electivos no aprobados SHALL llevar la marca `opcional` (R7). La marca SHALL verse como el texto "Opcional" en la tarjeta de la malla y en la lista del planificador.

#### Scenario: Tres electivos aprobados
- **WHEN** ZZ-125, ZZ-001, IS-882, IS-884 e IS-883 están aprobados
- **THEN** IS-885 está habilitado y marcado como opcional (D10)

#### Scenario: Opcional visible
- **WHEN** hay 3 electivos aprobados y el usuario mira IS-885 en la malla o en el planificador
- **THEN** IS-885 muestra "Opcional"

#### Scenario: Menos de tres electivos
- **WHEN** hay 2 electivos aprobados
- **THEN** ningún electivo muestra "Opcional"

### Requirement: Motivos visibles en la malla
Cada curso bloqueado SHALL mostrar en su tarjeta un candado cerrado y sus motivos en texto: "Falta <código>" por cada prerrequisito y "Faltan <n> créditos (mínimo <m>)" por el mínimo. Puede mostrar los dos tipos a la vez. Si el curso es dependiente de un curso desaprobado, SHALL mostrar en su lugar "Bloqueado por <código>" en rojo (ver `consecuencias-cambio`).

#### Scenario: Prerrequisito faltante
- **WHEN** IS-181 e IS-182 están aprobados y el usuario mira IS-282
- **THEN** su tarjeta está atenuada, con candado cerrado y el texto "Falta IS-281"

#### Scenario: Créditos faltantes
- **WHEN** hay 62 créditos aprobados y el usuario mira IS-380 (mínimo 63)
- **THEN** su tarjeta muestra "Faltan 1 créditos (mínimo 63)"

#### Scenario: Dos tipos de motivo
- **WHEN** un curso tiene un prerrequisito sin aprobar y un mínimo de créditos no alcanzado
- **THEN** su tarjeta muestra los dos motivos

#### Scenario: Dependiente de un desaprobado
- **WHEN** IS-482 está desaprobado y el usuario mira IS-582
- **THEN** su tarjeta muestra "Bloqueado por IS-482" en rojo y no "Falta IS-581"
