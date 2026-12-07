# Spec Delta

## Purpose

Fija cómo se publica el sistema en Cloudflare: un front público que sirve la página y reenvía la API, y un back privado que es el único con acceso a D1.

## ADDED Requirements

### Requirement: Front público con reenvío de la API
El Worker `malla-front-e07` SHALL servir los archivos de `front/public/` en su URL `workers.dev` y reenviar intacta toda petición `/api/*` al back por el Service Binding `API`, sin lógica de negocio.

#### Scenario: Página principal
- **WHEN** se pide `curl -I <url-front>/`
- **THEN** responde 200 con contenido HTML

#### Scenario: API por el front
- **WHEN** se pide `curl -i <url-front>/api/cursos`
- **THEN** la respuesta es la del back (200 con 62 cursos)

### Requirement: Back sin URL pública
El Worker `malla-api-e07` SHALL NOT responder desde ninguna URL pública: su subdominio `workers.dev` y sus vistas previas SHALL estar desactivados.

#### Scenario: Revisión por MCP
- **WHEN** se consulta por MCP el subdominio de `malla-api-e07`
- **THEN** figura con `enabled: false` y `previews_enabled: false`

### Requirement: Acceso exclusivo a D1
Solo el back SHALL tener el binding `DB` a `malla-sistemas-e07`; el front SHALL NOT tener bindings de D1.

#### Scenario: Bindings del front
- **WHEN** se listan por MCP los bindings de `malla-front-e07`
- **THEN** solo aparecen `ASSETS` y `API`

### Requirement: Rutas fuera de la API en el back
Una petición que llegue al back con una ruta que no empieza por `/api/` SHALL responder 404 JSON.

#### Scenario: Ruta raíz en el back
- **WHEN** el back recibe `GET /`
- **THEN** responde 404 JSON con `error.codigo = "no_encontrado"`
