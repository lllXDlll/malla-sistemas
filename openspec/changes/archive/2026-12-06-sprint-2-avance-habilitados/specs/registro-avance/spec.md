# Spec Delta

## Purpose

Permite al estudiante marcar cada curso como pendiente, aprobado o desaprobado, mantiene su avance siempre coherente con los prerrequisitos y lo conserva en el navegador mientras usa la página como invitado.

## ADDED Requirements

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
