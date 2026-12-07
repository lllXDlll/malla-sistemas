# registro-avance Specification

## Purpose

Permite al estudiante marcar cada curso como pendiente, aprobado o desaprobado, mantiene su avance siempre coherente con los prerrequisitos y lo conserva en el navegador mientras usa la página como invitado.

## Requirements

### Requirement: Selector de estado
Cada tarjeta de la malla SHALL tener un selector propio con los estados "Pendiente", "Aprobado" y "Desaprobado", con una etiqueta accesible que nombra el curso. Usar el selector SHALL NOT seleccionar la tarjeta ni abrir el detalle.

#### Scenario: Marcar un curso
- **WHEN** el usuario elige "Aprobado" en el selector de IS-181
- **THEN** IS-181 queda aprobado y el panel de detalle no se abre

### Requirement: Curso bloqueado no se marca
Un curso bloqueado SHALL tener el selector deshabilitado y no cambiar a `aprobado` ni a `desaprobado`; el intento devuelve los motivos del bloqueo y deja el avance igual. Pasar un curso a pendiente SHALL estar siempre permitido (R13).

#### Scenario: Prerrequisito sin aprobar
- **WHEN** no hay avance y se intenta marcar IS-282 como aprobado
- **THEN** no se permite, el motivo es `{ tipo: 'prerrequisito', curso: 'IS-281' }` y el avance sigue vacío (D28)

#### Scenario: Mínimo no alcanzado
- **WHEN** hay 61 créditos aprobados y se intenta marcar IS-380 como desaprobado
- **THEN** no se permite y el motivo es `{ tipo: 'creditos', minimo: 63, faltan: 2 }` (D29)

### Requirement: Coherencia en cascada
Cuando un curso sale de `aprobado` (a pendiente o a desaprobado), todo curso marcado que deje de cumplir sus prerrequisitos o su mínimo de créditos SHALL pasar a pendiente, en cascada. Un curso nunca cuenta para su propio mínimo (R14).

#### Scenario: Quitar un prerrequisito
- **WHEN** IS-182, IS-281 e IS-282 están aprobados e IS-281 pasa a pendiente
- **THEN** queda solo IS-182 aprobado e IS-282 se desmarca (D13)

#### Scenario: Desaprobar un prerrequisito
- **WHEN** IS-182, IS-281 e IS-282 están aprobados e IS-281 pasa a desaprobado
- **THEN** quedan IS-182 aprobado e IS-281 desaprobado, e IS-282 se desmarca (D26)

#### Scenario: Bajar del mínimo de créditos
- **WHEN** ZZ-061, ZZ-002, IS-380 e IS-386 están aprobados y ZZ-002 pasa a pendiente
- **THEN** queda solo ZZ-061 aprobado e IS-380 e IS-386 se desmarcan (D27)

#### Scenario: Cascada completa
- **WHEN** IS-182 e IS-281 están aprobados, IS-282 desaprobado e IS-182 pasa a pendiente
- **THEN** el avance queda vacío y se desmarcan IS-281 e IS-282 (D30)

### Requirement: Aviso antes de desmarcar
Si un cambio va a desmarcar otros cursos, la página SHALL mostrar un aviso que los nombra ("Se desmarcará IS-282 porque deja de cumplir sus requisitos") con las opciones "Continuar" y "Cancelar" antes de aplicarlo. "Cancelar" deja todo como estaba. Si no se desmarca ningún curso, el cambio se aplica sin aviso.

#### Scenario: Continuar
- **WHEN** IS-182, IS-281 e IS-282 están aprobados, el usuario pasa IS-281 a pendiente y elige "Continuar"
- **THEN** IS-281 e IS-282 quedan pendientes

#### Scenario: Cancelar
- **WHEN** en la misma situación el usuario elige "Cancelar"
- **THEN** los tres cursos siguen aprobados y el selector de IS-281 vuelve a mostrar "Aprobado"

#### Scenario: Sin dependientes marcados
- **WHEN** solo IS-182 está aprobado y pasa a pendiente
- **THEN** el cambio se aplica sin aviso

### Requirement: Contador de créditos aprobados
La página SHALL mostrar los créditos aprobados y actualizarlos con cada cambio.

#### Scenario: Desaprobado no suma
- **WHEN** MA-181 y LE-181 están aprobados y FI-181 se marca como desaprobado
- **THEN** el contador muestra 8 créditos y la tarjeta de FI-181 tiene borde rojo y el texto "Volver a llevar"

### Requirement: Aprobar un semestre
Cada semestre SHALL tener un botón que marca como aprobados todos sus cursos sin aprobar. El botón SHALL estar habilitado solo si el semestre tiene al menos un curso sin aprobar y todos sus cursos sin aprobar están habilitados (R15).

#### Scenario: Primer semestre sin avance
- **WHEN** no hay avance
- **THEN** el botón del semestre 1 está habilitado (D31)

#### Scenario: Semestre con un curso bloqueado
- **WHEN** no hay avance
- **THEN** el botón del semestre 4 está deshabilitado porque IS-282 está bloqueado (D32)

#### Scenario: Semestre que se vuelve aprobable
- **WHEN** IS-182 e IS-281 están aprobados
- **THEN** el botón del semestre 4 está habilitado (D33)

### Requirement: Avance del invitado en el navegador
El invitado SHALL empezar con la malla limpia y su avance SHALL sobrevivir a una recarga de la página (P14). Al cargar, se descartan los códigos que no existen en el catálogo, los estados no válidos y los cursos que no cumplen sus requisitos.

#### Scenario: Recargar la página
- **WHEN** el invitado aprueba IS-181 y recarga la página
- **THEN** IS-181 sigue aprobado

#### Scenario: Primera visita
- **WHEN** el navegador no tiene avance guardado
- **THEN** todos los cursos están pendientes

#### Scenario: Avance guardado dañado
- **WHEN** lo guardado no es un avance válido
- **THEN** la página carga con la malla limpia, sin error

### Requirement: Avance de la cuenta con sesión
Con una sesión iniciada, la malla SHALL cargar el avance desde `GET /api/progreso`. Cada cambio de estado SHALL guardarse con `PUT /api/progreso/:codigo` o, al volver a pendiente, con `DELETE /api/progreso/:codigo`. Esto incluye los cursos desmarcados en cascada y "Aprobar semestre". Con sesión, el avance del invitado en localStorage no se muestra ni se modifica, salvo para ofrecer subirlo a la cuenta (ver "Subir el avance del invitado").

#### Scenario: Mismo avance en otro navegador
- **WHEN** el usuario aprueba IS-281 en un navegador y abre la malla en otro con la misma cuenta
- **THEN** IS-281 aparece aprobado en el segundo navegador

#### Scenario: Cascada guardada en la cuenta
- **WHEN** con sesión, con IS-182 e IS-281 aprobados, se quita IS-182 y se confirma el aviso que desmarca IS-281
- **THEN** se envía un DELETE por IS-182 y otro por IS-281, y al recargar los dos siguen pendientes

#### Scenario: Avance del invitado intacto
- **WHEN** el invitado tenía MA-181 aprobado en localStorage, inicia sesión en una cuenta sin avance y responde "Ahora no" a la pregunta de subirlo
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

### Requirement: Ofrecer subir el avance del invitado
Al abrir la malla con sesión, si el navegador tiene avance de invitado con al menos un curso marcado, la malla SHALL preguntar "¿Subir tus N cursos marcados a tu cuenta?" con los botones "Ahora no" y "Subir", en un diálogo adaptado de `stitch/malla_subir_avance`. N cuenta los cursos marcados del invitado después de aplicar R14.

#### Scenario: Cinco cursos marcados
- **WHEN** el invitado tenía 5 cursos marcados e inicia sesión
- **THEN** al llegar a la malla ve "¿Subir tus 5 cursos marcados a tu cuenta?"

#### Scenario: Sin avance de invitado
- **WHEN** el navegador no tiene cursos marcados como invitado y el usuario inicia sesión
- **THEN** no aparece la pregunta

### Requirement: Subir el avance del invitado
Al pulsar "Subir", la malla SHALL juntar el avance de la cuenta con el del invitado (en los cursos repetidos manda la cuenta), aplicar R14 y enviar a `POST /api/progreso/importar` solo las filas nuevas que quedan coherentes. Los cursos que la cuenta ya tenía no SHALL cambiar. Si la subida funciona, SHALL borrar el avance del invitado y mostrar el avance de la cuenta actualizado.

#### Scenario: Cuenta manda
- **WHEN** la cuenta tiene IS-181 aprobado, el invitado tiene IS-181 desaprobado y MA-181 aprobado, y el usuario pulsa "Subir"
- **THEN** se envía solo MA-181, IS-181 sigue aprobado, MA-181 queda aprobado y el localStorage del invitado queda vacío

#### Scenario: Fila incoherente
- **WHEN** el invitado tiene IS-281 aprobado sin IS-182 aprobado en ninguno de los dos avances
- **THEN** IS-281 no se envía

### Requirement: Posponer o fallar la subida
"Ahora no" y Esc SHALL cerrar la pregunta sin cambiar nada, y la pregunta no SHALL volver en esa pestaña hasta que se cierre. Si la subida falla, la malla SHALL avisar del error con el aviso de guardado y conservar el avance del invitado.

#### Scenario: Ahora no
- **WHEN** el usuario pulsa "Ahora no" y recarga la malla en la misma pestaña
- **THEN** la pregunta no vuelve a aparecer y el avance del invitado sigue en localStorage

#### Scenario: Error al subir
- **WHEN** `POST /api/progreso/importar` responde 500
- **THEN** se ve el aviso de error y el avance del invitado sigue en localStorage
