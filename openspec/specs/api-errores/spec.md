# api-errores Specification

## Purpose

Define cómo responde la API cuando algo sale mal, con un formato JSON único y predecible para que el front y quien depura sepan qué pasó sin ver detalles internos.

## Requirements

### Requirement: Formato de error único
Toda respuesta de error de `/api/*` SHALL ser JSON con un objeto `error` que tiene `codigo` (texto fijo de docs/04-API.md) y `mensaje` (texto en español).

#### Scenario: Forma del cuerpo
- **WHEN** cualquier ruta de la API responde con un código 4xx o 5xx
- **THEN** el cuerpo es `{ "error": { "codigo": ..., "mensaje": ... } }` con tipo de contenido JSON

### Requirement: Ruta inexistente
Una ruta `/api/*` que no existe SHALL responder 404 JSON con `error.codigo = "no_encontrado"`.

#### Scenario: Ruta desconocida
- **WHEN** se pide `GET /api/inexistente`
- **THEN** responde 404 con `error.codigo = "no_encontrado"`

### Requirement: Método no permitido
Un método no admitido en una ruta existente SHALL responder 405 con `error.codigo = "metodo_no_permitido"` y la cabecera `Allow` con los métodos válidos.

#### Scenario: POST sobre el catálogo
- **WHEN** se pide `POST /api/cursos`
- **THEN** responde 405 con la cabecera `Allow: GET`

### Requirement: Error interno sin detalles
Un fallo inesperado (por ejemplo, de D1) SHALL responder 500 con `error.codigo = "error_interno"` y el mensaje "Ocurrió un error. Intenta de nuevo."; el detalle SHALL ir solo a los logs.

#### Scenario: Fallo de la base
- **WHEN** el repositorio lanza un error no previsto
- **THEN** la respuesta es 500 con el mensaje genérico, sin texto del error original, y el detalle se escribe con `console.error`
