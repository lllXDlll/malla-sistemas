# catalogo-datos Specification

## Purpose

Guarda en D1 el Plan 2018 Reajustado de Ingeniería de Sistemas (cursos, prerrequisitos y requisitos de grado) de forma reproducible y verificable por MCP, como única fuente de datos de la malla.

## Requirements

### Requirement: Carga completa del plan
La base D1 `malla-sistemas-e07` SHALL contener exactamente los 62 cursos, los 33 prerrequisitos y los 3 requisitos de grado definidos en docs/03-DATOS.md secciones 4 a 6, sin datos inventados.

#### Scenario: Conteos después de cargar
- **WHEN** se aplican las migraciones y el seed sobre una base vacía
- **THEN** `cursos` tiene 62 filas, `prerrequisitos` 33 y `requisitos_grado` 3

#### Scenario: Conteo por tipo y electivo
- **WHEN** se agrupan los cursos por `tipo` y `electivo`
- **THEN** el resultado es especialidad/0: 26 cursos y 96 créditos; especialidad/1: 6 y 18; especifico/0: 20 y 71; general/0: 10 y 35

#### Scenario: Créditos obligatorios
- **WHEN** se suman los créditos de los cursos no electivos
- **THEN** el total es 202

### Requirement: Carga reproducible
Aplicar migraciones y seed SHALL ser idempotente: una segunda ejecución no falla ni duplica filas, y cada migración queda registrada una sola vez en `d1_migrations`.

#### Scenario: Segunda ejecución
- **WHEN** se ejecuta el procedimiento M por segunda vez
- **THEN** no hay errores, los conteos siguen siendo 62, 33 y 3, y ninguna migración se vuelve a aplicar

### Requirement: Integridad referencial
La base SHALL rechazar un prerrequisito que apunte a un curso inexistente.

#### Scenario: Prerrequisito con curso inexistente
- **WHEN** se intenta insertar un prerrequisito con el código `XX-999`
- **THEN** la inserción falla por clave foránea y no queda ninguna fila nueva

### Requirement: Verificación por MCP
Los datos de D1 SHALL poder comprobarse con consultas de solo lectura por el MCP de Cloudflare y SHALL coincidir con lo que entrega la API pública.

#### Scenario: Prerrequisitos de cursos de tesis
- **WHEN** se consultan por MCP los prerrequisitos de IS-582 e IS-482
- **THEN** IS-582 requiere IS-581 e IS-482 requiere IS-481, igual que en `GET /api/cursos`

#### Scenario: Evidencia sin secretos
- **WHEN** se registra la verificación en docs/PROGRESO.md
- **THEN** se anota la herramienta MCP usada y el resultado resumido, sin tokens ni correos completos
