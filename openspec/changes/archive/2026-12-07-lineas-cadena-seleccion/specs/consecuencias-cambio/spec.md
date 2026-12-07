# Spec Delta: consecuencias-cambio

## MODIFIED Requirements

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
