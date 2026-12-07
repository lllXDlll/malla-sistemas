# Spec Delta

## MODIFIED Requirements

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
