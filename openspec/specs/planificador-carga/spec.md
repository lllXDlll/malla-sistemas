# planificador-carga Specification

## Purpose

Permite al estudiante armar la carga de cursos de su próximo semestre con los cursos que puede llevar y ver si respeta los límites de matrícula, sin guardar nada.

## Requirements

### Requirement: Validar la carga
La validación de una carga SHALL devolver el total de créditos de la selección y el máximo permitido: 26 si el estudiante fue invicto el semestre anterior y 22 si no (R11). SHALL dar un error si el total supera el máximo y un aviso si el total es menor que 12.

#### Scenario: Excede el máximo
- **WHEN** sin avance, se valida LE-181, MA-181, FI-181, IS-181, IS-182, ZZ-003 y ZZ-002 sin invicto
- **THEN** el total es 23, el máximo 22 y hay un error `excede_maximo` con total 23 y máximo 22 (D17)

#### Scenario: Invicto
- **WHEN** se valida la misma carga con invicto
- **THEN** el total es 23, el máximo 26 y no hay errores (D18)

#### Scenario: Por debajo del mínimo
- **WHEN** sin avance, se valida MA-181, FI-181 e IS-181 sin invicto
- **THEN** el total es 11 y hay un aviso `bajo_minimo` con total 11 y mínimo 12 (D19)

### Requirement: Solo cursos habilitados
La validación SHALL dar un error `no_habilitado` por cada curso de la carga que no esté habilitado. Un curso desaprobado cuenta como habilitado si cumple sus requisitos.

#### Scenario: Curso bloqueado en la carga
- **WHEN** sin avance, se valida IS-282 sin invicto
- **THEN** los errores incluyen `no_habilitado` para IS-282 (D20)

### Requirement: Un electivo por semestre
La validación SHALL dar un error `mas_de_un_electivo` con los electivos ordenados si la carga tiene más de un curso electivo (P16).

#### Scenario: Dos electivos
- **WHEN** con ZZ-125 y ZZ-001 aprobados, se valida IS-884 e IS-882 sin invicto
- **THEN** el total es 6 y hay un error `mas_de_un_electivo` con IS-882 e IS-884 (D34)

### Requirement: Cursos no exonerables en la carga
La validación SHALL devolver, en el orden de la carga, los cursos marcados como no exonerables.

#### Scenario: IS-582 en la carga
- **WHEN** con IS-482 e IS-581 aprobados, se valida IS-582
- **THEN** los no exonerables son IS-582 (D21)

### Requirement: Página del planificador
`planificador.html` SHALL seguir la estructura y el estilo de `stitch/planificador_de_matr_cula`, con el aviso "Simulación: esta carga no se guarda.". A la izquierda, SHALL listar los cursos que el estudiante puede llevar según su avance. A la derecha, SHALL mostrar su carga. Cada curso SHALL mostrar código, nombre y créditos.

#### Scenario: Cursos que puede llevar
- **WHEN** un invitado sin avance abre el planificador
- **THEN** la lista de la izquierda tiene los cursos habilitados y no muestra IS-282 ni ningún curso aprobado

#### Scenario: Carga vacía
- **WHEN** todavía no se agregó ningún curso
- **THEN** la carga muestra "Agrega cursos desde la lista de la izquierda" y el total es 0 créditos

### Requirement: Agregar y quitar cursos
Cada curso de la lista SHALL tener un botón para agregarlo a la carga, y cada curso de la carga uno para quitarlo. Un curso agregado SHALL salir de la lista de la izquierda y volver a ella al quitarlo. El total SHALL actualizarse en cada cambio.

#### Scenario: Agregar y quitar
- **WHEN** el usuario agrega MA-181 y luego lo quita
- **THEN** el total pasa de 0 a 5 créditos y vuelve a 0, y MA-181 vuelve a la lista

### Requirement: Mensajes de la carga
Debajo de la carga SHALL verse el total y el máximo, y cada resultado de la validación como mensaje con ícono y texto: "Excede el máximo de N", "Por debajo del mínimo de 12 créditos", "<código> no está habilitado" y "Solo puedes llevar un electivo por semestre". Los errores SHALL verse en rojo y los avisos en ámbar.

#### Scenario: Demo del sprint
- **WHEN** el usuario arma una carga de 23 créditos sin marcar "Fui invicto el semestre anterior"
- **THEN** ve "Excede el máximo de 22"

#### Scenario: Marcar invicto
- **WHEN** con la misma carga marca "Fui invicto el semestre anterior"
- **THEN** el máximo pasa a 26 y el error desaparece

#### Scenario: Dos electivos en la carga
- **WHEN** con 126 créditos aprobados, el usuario agrega IS-882 e IS-884
- **THEN** ve "Solo puedes llevar un electivo por semestre"

### Requirement: Etiqueta No exonerable
Cada curso no exonerable SHALL mostrar la etiqueta "No exonerable" dentro de la carga (P06: sin explicación adicional).

#### Scenario: Agregar IS-482
- **WHEN** el usuario agrega IS-482 a su carga
- **THEN** IS-482 muestra "No exonerable" en la carga

### Requirement: La carga no se guarda
La carga y la casilla de invicto SHALL ser una simulación: no SHALL escribirse en D1 ni en localStorage, y se pierden al salir de la página.

#### Scenario: Recargar el planificador
- **WHEN** el usuario arma una carga, marca invicto y recarga la página
- **THEN** la carga está vacía, la casilla desmarcada y no se envió ninguna petición de escritura a la API

### Requirement: Avance según la sesión en el planificador
El planificador SHALL usar el mismo avance que la malla: el de la cuenta con sesión y el del invitado sin ella, con la regla R14 aplicada.

#### Scenario: Con sesión
- **WHEN** un usuario con IS-181 e IS-182 aprobados en su cuenta abre el planificador
- **THEN** IS-281 está en la lista y IS-181 e IS-182 no

### Requirement: Estados de carga y error del planificador
Mientras se cargan el catálogo y el avance, el planificador SHALL mostrar un estado de carga. Si la API falla, SHALL mostrar un error con un botón "Reintentar".

#### Scenario: API caída
- **WHEN** `GET /api/cursos` falla
- **THEN** se ve el error con "Reintentar" y, al pulsarlo con la API de vuelta, aparecen las listas
