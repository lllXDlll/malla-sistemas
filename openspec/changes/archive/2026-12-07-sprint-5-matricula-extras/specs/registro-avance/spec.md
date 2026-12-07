# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
