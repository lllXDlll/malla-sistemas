# Spec Delta

## ADDED Requirements

### Requirement: Avance de la cuenta con sesión
Con una sesión iniciada, la malla SHALL cargar el avance desde `GET /api/progreso`. Cada cambio de estado SHALL guardarse con `PUT /api/progreso/:codigo` o, al volver a pendiente, con `DELETE /api/progreso/:codigo`. Esto incluye los cursos desmarcados en cascada y "Aprobar semestre". Con sesión, el avance del invitado en localStorage no se lee ni se modifica.

#### Scenario: Mismo avance en otro navegador
- **WHEN** el usuario aprueba IS-281 en un navegador y abre la malla en otro con la misma cuenta
- **THEN** IS-281 aparece aprobado en el segundo navegador

#### Scenario: Cascada guardada en la cuenta
- **WHEN** con sesión, con IS-182 e IS-281 aprobados, se quita IS-182 y se confirma el aviso que desmarca IS-281
- **THEN** se envía un DELETE por IS-182 y otro por IS-281, y al recargar los dos siguen pendientes

#### Scenario: Avance del invitado intacto
- **WHEN** el invitado tenía MA-181 aprobado en localStorage e inicia sesión en una cuenta sin avance
- **THEN** la malla muestra la cuenta sin avance y, al cerrar sesión, MA-181 vuelve a verse aprobado

### Requirement: Revertir si el guardado falla
Si guardar un cambio en la cuenta falla (error de red o respuesta de error), la malla SHALL volver al estado anterior al cambio y mostrar un mensaje de error anunciado a lectores de pantalla. Las escrituras de ese cambio que sí se aplicaron SHALL deshacerse en la cuenta.

#### Scenario: Sin conexión al guardar
- **WHEN** con sesión se marca IS-281 como aprobado y la petición falla
- **THEN** IS-281 vuelve a pendiente en pantalla y se muestra "No se pudo guardar el cambio. Intenta de nuevo."

#### Scenario: Falla a mitad de una cascada
- **WHEN** un cambio necesita dos escrituras y la segunda falla
- **THEN** la primera se deshace, la malla muestra el estado anterior y aparece el mensaje de error

### Requirement: Sesión vencida al guardar
Si al guardar la API responde 401, la malla SHALL revertir el cambio y avisar que la sesión terminó, con un enlace para iniciar sesión otra vez.

#### Scenario: Sesión vencida
- **WHEN** con la página abierta la sesión vence y el usuario marca un curso
- **THEN** el curso vuelve a su estado anterior y se muestra "Tu sesión terminó. Inicia sesión otra vez." con un enlace a `acceso.html`
