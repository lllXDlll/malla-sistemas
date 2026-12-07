# catalogo-api Specification

## Purpose

Entrega por HTTP, en JSON y sin sesión, el catálogo del plan (cursos, prerrequisitos, cursos que desbloquea y requisitos de grado) para que el front pinte la malla sin datos incrustados.

## Requirements

### Requirement: Lista completa de cursos
`GET /api/cursos` SHALL responder 200 con `{ "cursos": [...] }`: los 62 cursos con los campos de docs/02-DOMINIO-MALLA.md sección 1, ordenados por `semestre` y luego por `codigo`, cada uno con su lista `prerrequisitos`.

#### Scenario: Catálogo completo
- **WHEN** se pide `GET /api/cursos`
- **THEN** responde 200 con 62 cursos y el primero es del semestre 1

#### Scenario: Prerrequisitos en la lista
- **WHEN** se busca IS-281 y LE-181 en la respuesta
- **THEN** IS-281 tiene `"prerrequisitos": ["IS-182"]` y LE-181 tiene `"prerrequisitos": []`

#### Scenario: Booleanos y mínimos
- **WHEN** se revisan IS-882 e IS-582
- **THEN** IS-882 tiene `"electivo": true` y `"creditosMinimos": 126`; IS-582 tiene `"noExonerable": true` y `"creditosMinimos": 63`; ningún campo booleano viene como 0 o 1

### Requirement: Una sola consulta para la lista
`GET /api/cursos` SHALL obtener cursos y prerrequisitos con una sola consulta a D1, nunca una consulta por curso.

#### Scenario: Conteo de consultas
- **WHEN** el caso de uso de listar cursos se ejecuta con un repositorio falso que cuenta llamadas
- **THEN** el repositorio recibe exactamente una llamada

### Requirement: Detalle de un curso
`GET /api/cursos/:codigo` SHALL responder 200 con `curso` (mismos campos que en la lista) y `desbloquea` (códigos que lo tienen como prerrequisito directo, ordenados).

#### Scenario: Curso existente
- **WHEN** se pide `GET /api/cursos/IS-281`
- **THEN** responde 200 con `"desbloquea": ["IS-282", "IS-286", "IS-381"]`

#### Scenario: Curso inexistente
- **WHEN** se pide `GET /api/cursos/XX-999`
- **THEN** responde 404 con `error.codigo = "no_encontrado"`

### Requirement: Requisitos de grado
`GET /api/requisitos` SHALL responder 200 con `{ "requisitos": [...] }`: 3 filas con `categoria`, `cantidad` y `creditos`.

#### Scenario: Tres categorías
- **WHEN** se pide `GET /api/requisitos`
- **THEN** responde obligatorias (56, 202), electivas (3, 9) e idioma (1, 6)
