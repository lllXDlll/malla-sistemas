# consecuencias-cambio Specification

## Purpose

Muestra en la malla el efecto de un cambio de estado: qué cursos se abren al aprobar uno y cuáles quedan bloqueados al desaprobarlo, también como simulación, para que el estudiante mida las consecuencias antes de matricularse.

## Requirements

### Requirement: Caminos al aprobar
Al aprobar un curso X, el sistema SHALL calcular, sobre los estados anteriores al cambio:

- `seHabilitan`: cursos que pasan de bloqueado a habilitado.
- `caminoAbierto`: dependientes de X que no están aprobados ni en `seHabilitan`.
- `porCreditos`: cursos de `seHabilitan` que no son dependientes de X.
- Las aristas entre X y esos cursos (R9).

Las listas siguen el orden por semestre y luego por código.

#### Scenario: Aprobar IS-182 sin avance
- **WHEN** en el catálogo de prueba no hay nada marcado y se aprueba IS-182
- **THEN** `seHabilitan` es IS-281, `caminoAbierto` es IS-282, `porCreditos` está vacío y las aristas son IS-182→IS-281 e IS-281→IS-282 (D14)

#### Scenario: Habilitados por créditos
- **WHEN** ZZ-061 está aprobado (61 créditos) y se aprueba IS-181 (pasa a 64)
- **THEN** `seHabilitan` es IS-283, IS-380 e IS-386, `caminoAbierto` está vacío y `porCreditos` es IS-380 e IS-386 (D15)

### Requirement: Consecuencias al desaprobar
Al desaprobar un curso X, el sistema SHALL calcular como `bloqueados` todos los dependientes de X, la suma de sus créditos y las aristas entre X y esos cursos (R10). El resultado SHALL ser el mismo en un cambio real y en una simulación.

#### Scenario: Desaprobar IS-482
- **WHEN** se calcula la consecuencia de desaprobar IS-482
- **THEN** `bloqueados` es IS-581 e IS-582, los créditos suman 6 y las aristas son IS-482→IS-581 e IS-581→IS-582 (D16)

### Requirement: Verde al aprobar en la malla
Cuando el usuario marca un curso como aprobado con su selector, la malla SHALL mostrar en sus tarjetas:

- Cada curso de `seHabilitan` en verde intenso, con candado abierto y "Se habilita". Si además está en `porCreditos`, agrega "Alcanzaste N créditos", con N igual a los créditos aprobados después del cambio.
- Los cursos de `caminoAbierto` no se pintan: aprobar un curso solo deja llevar el siguiente inmediato, así que siguen con su estilo y sus motivos de bloqueo.

#### Scenario: Aprobar IS-182 en la malla
- **WHEN** sin avance, el usuario marca IS-182 como aprobado
- **THEN** IS-281 se ve en verde intenso con "Se habilita" e IS-282 sigue bloqueado con "Falta IS-281"

#### Scenario: Alcanzar un mínimo de créditos
- **WHEN** con 61 créditos aprobados el usuario aprueba un curso de 3 créditos y eso habilita IS-380
- **THEN** IS-380 muestra "Se habilita" y "Alcanzaste 64 créditos"

### Requirement: Duración del verde
El verde SHALL mantenerse hasta que el usuario haga clic en una tarjeta, pulse "Limpiar" o haga otro cambio de estado. Aprobar otro curso SHALL reemplazarlo por el verde del nuevo curso. Si el guardado falla y el cambio se revierte, el verde SHALL quitarse. "Aprobar semestre" no muestra verde.

#### Scenario: Limpiar
- **WHEN** IS-281 está en verde por aprobar IS-182 y el usuario pulsa "Limpiar"
- **THEN** IS-281 deja de estar en verde, y IS-182 y la línea IS-182→IS-281 siguen en verde (verde de los aprobados)

#### Scenario: Clic en otro curso
- **WHEN** IS-281 está en verde y el usuario hace clic en la tarjeta de MA-181
- **THEN** el verde desaparece y se ve la cadena de MA-181

#### Scenario: Guardado fallido
- **WHEN** con sesión se aprueba IS-182 y el guardado falla
- **THEN** IS-182 vuelve a pendiente y ninguna tarjeta queda en verde

### Requirement: Verde de los cursos aprobados
Cada curso aprobado SHALL verse en verde, con "Aprobado", mientras siga aprobado. Cada línea que sale de un curso aprobado SHALL verse verde, aunque el curso de llegada siga bloqueado por otro prerrequisito. Este verde no es pasajero: no lo quitan "Limpiar", un clic en una tarjeta ni cerrar el detalle, y se mantiene al recargar; solo desaparece cuando el curso cambia a otro estado. El rojo de una simulación tiene prioridad sobre él; una selección lo atenúa fuera de su cadena.

#### Scenario: El aprobado sigue verde
- **WHEN** IS-182 está aprobado, el usuario pulsa "Limpiar" y recarga la página
- **THEN** IS-182 se ve en verde con "Aprobado" y la línea IS-182→IS-281 es verde

#### Scenario: Línea hacia un curso que aún está bloqueado
- **WHEN** IS-182 está aprobado e IS-283 no
- **THEN** la línea IS-182→IS-389 es verde aunque IS-389 siga bloqueado con "Falta IS-283"

#### Scenario: Cambiar el estado quita el verde
- **WHEN** IS-182 está aprobado y el usuario lo marca como pendiente
- **THEN** IS-182 deja de verse en verde y sus líneas vuelven a gris

#### Scenario: Línea de un aprobado fuera de la cadena seleccionada
- **WHEN** IS-182 está aprobado y el usuario selecciona MA-181
- **THEN** la línea IS-182→IS-281 se ve atenuada mientras MA-181 siga seleccionado
- **AND** al cerrar el detalle vuelve a verse verde

### Requirement: Rojo mientras un curso está desaprobado
Mientras un curso X esté desaprobado, cada dependiente de X SHALL verse en rojo, con candado cerrado y "Bloqueado por X". Si lo bloquean varios desaprobados, el texto SHALL nombrarlos a todos. El rojo SHALL verse también después de recargar y SHALL desaparecer cuando X deja de estar desaprobado.

#### Scenario: Desaprobar IS-482
- **WHEN** el usuario marca IS-482 como desaprobado
- **THEN** IS-581 e IS-582 se ven en rojo con "Bloqueado por IS-482"

#### Scenario: Recargar la página
- **WHEN** IS-482 está desaprobado y el usuario recarga
- **THEN** IS-581 e IS-582 siguen en rojo

#### Scenario: Aprobar después
- **WHEN** IS-482 pasa de desaprobado a aprobado
- **THEN** IS-581 e IS-582 dejan de verse en rojo

### Requirement: Aviso de cursos bloqueados
Al marcar un curso como desaprobado, la malla SHALL mostrar un aviso anunciado a lectores de pantalla con la cantidad de cursos bloqueados y sus créditos, por ejemplo "Se bloquean 2 cursos (6 créditos)", con un botón para cerrarlo. Con un solo curso dice "Se bloquea 1 curso (N créditos)". Sin dependientes dice "No se bloquea ningún curso".

#### Scenario: Aviso al desaprobar IS-482
- **WHEN** el usuario marca IS-482 como desaprobado
- **THEN** aparece "Se bloquean 2 cursos (6 créditos)" y al cerrarlo desaparece, pero el rojo sigue

#### Scenario: Recarga sin aviso
- **WHEN** IS-482 ya estaba desaprobado y el usuario recarga
- **THEN** el rojo se ve, pero el aviso no aparece

### Requirement: Simular desaprobado desde el detalle
El panel de detalle de un curso SHALL ofrecer el botón "Simular desaprobado". Al pulsarlo, la malla SHALL mostrar el mismo rojo y el mismo aviso que si el curso se desaprobara, marcados como simulación, sin cambiar ni guardar ningún estado. La simulación SHALL terminar al cerrar el aviso, al pulsar "Limpiar", al cerrar el detalle o al hacer un cambio de estado.

#### Scenario: Simular IS-482
- **WHEN** el usuario abre el detalle de IS-482 y pulsa "Simular desaprobado"
- **THEN** IS-581 e IS-582 se ven en rojo con "Bloqueado por IS-482", aparece "Simulación: se bloquean 2 cursos (6 créditos)" y el estado de IS-482 no cambia, ni en pantalla ni en lo guardado

#### Scenario: Terminar la simulación
- **WHEN** hay una simulación a la vista y el usuario cierra el detalle
- **THEN** la malla vuelve a verse según los estados guardados

### Requirement: Botón Limpiar
La barra de la malla SHALL tener un botón "Limpiar" que quita el verde, la simulación y la selección de curso. No SHALL cambiar ningún estado ni quitar el rojo de los cursos realmente desaprobados.

#### Scenario: Limpiar con un desaprobado real
- **WHEN** IS-482 está desaprobado, IS-281 está en verde y el usuario pulsa "Limpiar"
- **THEN** el verde desaparece y IS-581 e IS-582 siguen en rojo
