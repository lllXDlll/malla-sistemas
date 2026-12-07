# Spec Delta

## ADDED Requirements

### Requirement: Secreto de Turnstile solo en el back
La clave secreta de Turnstile SHALL existir solo como secreto `TURNSTILE_SECRET` del Worker `malla-api-e07`. SHALL conservarse en cada despliegue del back. Nunca aparece en el repositorio, en el front ni en la salida de una herramienta. La clave de sitio es pública y vive en `acceso.html`.

#### Scenario: Lista de secretos del back
- **WHEN** se revisa por MCP la lista de secretos de `malla-api-e07` después de un despliegue
- **THEN** figura el nombre `TURNSTILE_SECRET`, sin su valor

#### Scenario: Front sin secretos
- **WHEN** se buscan secretos en los bindings del front y en `front/public/`
- **THEN** solo aparece la clave de sitio de Turnstile

### Requirement: Tablas de cuentas y progreso migradas
D1 `malla-sistemas-e07` SHALL tener las tablas `usuarios`, `sesiones` y `progreso` de `docs/03-DATOS.md` sección 2. Las migraciones `0002_cuentas` y `0003_progreso` SHALL quedar anotadas en `d1_migrations`. Aplicarlas no SHALL borrar ni cambiar datos existentes.

#### Scenario: Migraciones aplicadas
- **WHEN** se consulta `d1_migrations` por MCP
- **THEN** figuran `0001_catalogo.sql`, `0002_cuentas.sql` y `0003_progreso.sql`, y los conteos del catálogo no cambian
