# Spec Delta

## ADDED Requirements

### Requirement: Importar avance a la cuenta
`POST /api/progreso/importar` SHALL recibir `{ "progreso": [{ "codigo", "estado" }] }` y agregar a la cuenta de la sesión solo los cursos que la cuenta no tiene. Los cursos que ya tiene no SHALL cambiar. Los códigos que no existen en el plan SHALL ignorarse. SHALL responder 200 con `agregados` (número) e `ignorados` (códigos inexistentes, sin repetir y ordenados).

#### Scenario: Agrega solo lo nuevo
- **WHEN** la cuenta tiene IS-181 aprobado e importa IS-181 desaprobado y MA-181 aprobado
- **THEN** responde 200 con `agregados: 1` e `ignorados: []`, IS-181 sigue aprobado y MA-181 queda aprobado

#### Scenario: Código inexistente
- **WHEN** se importa XX-999 aprobado
- **THEN** responde 200 con `agregados: 0` e `ignorados: ["XX-999"]`

#### Scenario: Lista vacía
- **WHEN** se importa `{ "progreso": [] }`
- **THEN** responde 200 con `agregados: 0` e `ignorados: []`

### Requirement: Importar exige sesión
`POST /api/progreso/importar` sin sesión válida SHALL responder 401, aunque el cuerpo no sea válido, y no SHALL escribir nada.

#### Scenario: Sin cookie
- **WHEN** se llama `POST /api/progreso/importar` sin cookie de sesión
- **THEN** responde 401

### Requirement: Cuerpo de la importación
Si el cuerpo no es un objeto JSON, si `progreso` no es una lista, si tiene más de 100 filas, o si una fila no tiene `codigo` de texto y `estado` `aprobado` o `desaprobado`, la importación SHALL responder 400 y no SHALL escribir nada. Si un código se repite, SHALL contar su primera fila.

#### Scenario: Estado no válido
- **WHEN** se importa una fila con `estado: "pendiente"`
- **THEN** responde 400 y la cuenta no cambia

#### Scenario: Código repetido
- **WHEN** una cuenta sin avance importa MA-181 aprobado y después MA-181 desaprobado
- **THEN** responde 200 con `agregados: 1` y MA-181 queda aprobado

### Requirement: Consultas de la importación
La importación SHALL usar como máximo 2 consultas a D1 además de la lectura de la sesión: una al módulo `catalogo` para saber qué códigos existen y una sola inserción que ignora los cursos que la cuenta ya tiene. Nunca SHALL hacer una consulta por curso. El back no revisa la coherencia con los prerrequisitos: el front envía solo filas coherentes (R14).

#### Scenario: Diez cursos
- **WHEN** se importan 10 cursos
- **THEN** el D1 falso registra como máximo 2 consultas además de la sesión

### Requirement: Métodos en la ruta de importación
Un método distinto de POST en `/api/progreso/importar` SHALL responder 405 con la cabecera `Allow` de todas las rutas que coinciden con esa dirección.

#### Scenario: GET sobre importar
- **WHEN** se llama `GET /api/progreso/importar`
- **THEN** responde 405 con `Allow: DELETE, POST, PUT`
