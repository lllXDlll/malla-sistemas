# Spec Delta

## Purpose

Guarda en D1 el avance de cada cuenta, curso por curso, para que el estudiante lo vea igual en cualquier navegador y nadie más pueda leerlo ni cambiarlo.

## ADDED Requirements

### Requirement: Rutas de progreso exigen sesión
`GET /api/progreso`, `PUT /api/progreso/:codigo` y `DELETE /api/progreso/:codigo` SHALL responder 401 `no_autenticado` sin una sesión vigente y no tocar D1.

#### Scenario: Leer sin cookie
- **WHEN** se llama `GET /api/progreso` sin cookie
- **THEN** responde 401 con `error.codigo` `no_autenticado`

#### Scenario: Guardar con sesión vencida
- **WHEN** se llama `PUT /api/progreso/IS-281` con una sesión vencida
- **THEN** responde 401 y no se escribe ninguna fila

### Requirement: Leer el avance
`GET /api/progreso` SHALL responder 200 con `{ progreso: [...] }`, una fila por curso marcado de la cuenta de la sesión. Cada fila lleva `codigo`, `estado` y `actualizadoEn` en ISO 8601 UTC. Los cursos pendientes no aparecen.

#### Scenario: Cuenta nueva
- **WHEN** una cuenta sin avance pide su progreso
- **THEN** responde 200 con `{ progreso: [] }`

#### Scenario: Cuenta con avance
- **WHEN** la cuenta guardó IS-181 como aprobado
- **THEN** la lista incluye `{ codigo: "IS-181", estado: "aprobado", actualizadoEn: "<fecha ISO>" }`

### Requirement: Guardar el estado de un curso
`PUT /api/progreso/:codigo` SHALL aceptar `{ estado }` con `aprobado` o `desaprobado`. Inserta la fila o actualiza la existente y responde 200 con `codigo`, `estado` y `actualizadoEn`. Responde 400 `validacion` si `estado` falta, tiene otro valor o el cuerpo no es JSON. Responde 404 `no_encontrado` si el curso no existe en el catálogo.

#### Scenario: Aprobar un curso
- **WHEN** se envía `PUT /api/progreso/IS-281` con `{ "estado": "aprobado" }`
- **THEN** responde 200 y `GET /api/progreso` incluye IS-281 aprobado

#### Scenario: Cambiar de aprobado a desaprobado
- **WHEN** IS-281 ya estaba aprobado y se envía `desaprobado`
- **THEN** la misma fila pasa a `desaprobado` y `actualizadoEn` cambia

#### Scenario: Estado inválido
- **WHEN** se envía `{ "estado": "pendiente" }`
- **THEN** responde 400 `validacion`

#### Scenario: Curso inexistente
- **WHEN** se envía `PUT /api/progreso/XX-999` con un estado válido
- **THEN** responde 404 `no_encontrado`

### Requirement: Volver un curso a pendiente
`DELETE /api/progreso/:codigo` SHALL borrar la fila del curso de la cuenta de la sesión y responder 204, también si la fila no existía.

#### Scenario: Quitar un curso marcado
- **WHEN** IS-281 estaba aprobado y se llama DELETE
- **THEN** responde 204 y IS-281 ya no aparece en `GET /api/progreso`

#### Scenario: Quitar un curso no marcado
- **WHEN** se llama DELETE sobre un curso sin fila
- **THEN** responde 204

### Requirement: Avance aislado por cuenta
Cada operación de progreso SHALL leer y escribir solo las filas de la cuenta de la sesión. Una cuenta nunca ve ni cambia el avance de otra.

#### Scenario: Dos cuentas
- **WHEN** la cuenta A aprueba IS-281 y la cuenta B pide su progreso
- **THEN** la lista de B no incluye IS-281

#### Scenario: Borrar en otra cuenta
- **WHEN** la cuenta B llama `DELETE /api/progreso/IS-281`
- **THEN** la fila de IS-281 de la cuenta A sigue igual

### Requirement: Métodos no admitidos en progreso
Un método no listado en una ruta de progreso SHALL responder 405 con la cabecera `Allow` correcta.

#### Scenario: POST sobre un curso
- **WHEN** se llama `POST /api/progreso/IS-281`
- **THEN** responde 405 con `Allow: DELETE, PUT`
