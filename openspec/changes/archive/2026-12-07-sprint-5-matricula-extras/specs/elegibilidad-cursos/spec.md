# Spec Delta

## MODIFIED Requirements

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
