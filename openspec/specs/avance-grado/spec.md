# avance-grado Specification

## Purpose

Muestra al estudiante cuánto le falta para el grado en cada categoría (obligatorias, electivas e idioma), a partir de su avance y de los requisitos del plan, para que pueda planificar su egreso.

## Requirements

### Requirement: Avance por categoría
El sistema SHALL calcular una fila por categoría de `GET /api/requisitos` con `categoria`, `cantidad`, `cantidadRequerida`, `creditos`, `creditosRequeridos` y `completo` (R12):

- Obligatorias: cursos no electivos aprobados.
- Electivas: electivos aprobados.
- Idioma: 1 y 6 créditos si el inglés está acreditado; si no, 0.

Una categoría está completa si alcanza su cantidad y sus créditos.

#### Scenario: Electivas completas sin inglés
- **WHEN** en el catálogo de prueba están aprobados ZZ-125, ZZ-001, IS-882, IS-884 e IS-883, con los requisitos de `docs/03-DATOS.md` y el inglés sin acreditar
- **THEN** electivas tiene cantidad 3, 9 créditos y está completa; idioma tiene 0 créditos y no está completa (D22)

#### Scenario: Inglés acreditado
- **WHEN** no hay cursos aprobados y el inglés está acreditado
- **THEN** idioma tiene 6 créditos y está completa (D23)

#### Scenario: Desaprobados no cuentan
- **WHEN** un electivo está desaprobado
- **THEN** no suma a la cantidad ni a los créditos de electivas

### Requirement: Página Mi avance
`avance.html` SHALL mostrar tres barras (obligatorias, electivas e idioma) con la estructura y el estilo de `stitch/mi_avance`. Cada barra SHALL mostrar en texto lo logrado y lo requerido en cursos y créditos, y "Completo" con un ícono cuando la categoría está completa. Los valores requeridos SHALL salir de `GET /api/requisitos`. No SHALL mostrar categorías que el plan no tiene, como extracurriculares.

#### Scenario: Sin avance
- **WHEN** un invitado sin cursos marcados abre `avance.html`
- **THEN** obligatorias muestra 0 de 56 cursos y 0 de 202 créditos, electivas 0 de 3 y 0 de 9, e idioma 0 de 6 créditos, sin ninguna categoría completa

#### Scenario: Electivas completas
- **WHEN** hay 3 electivos aprobados que suman 9 créditos
- **THEN** la barra de electivas está llena y muestra "Completo"

### Requirement: Avance según la sesión
`avance.html` SHALL usar el mismo avance que la malla: el de la cuenta si `GET /api/me` responde 200, y el del invitado en ese navegador si no. Su barra superior SHALL mostrar "Iniciar sesión", o el nombre y "Cerrar sesión", como la malla.

#### Scenario: Con sesión
- **WHEN** la cuenta tiene IS-182 e IS-281 aprobados y abre `avance.html` en otro navegador
- **THEN** obligatorias muestra 2 cursos y 7 créditos

### Requirement: Casilla de inglés acreditado
`avance.html` SHALL tener la casilla "Idioma inglés acreditado". Al marcarla, la barra de idioma SHALL pasar a 6 de 6 créditos y quedar completa. El valor se guarda en el navegador, también con sesión (P09), y no cambia los créditos aprobados de la malla ni los mínimos de créditos (R1).

#### Scenario: Marcar inglés
- **WHEN** el usuario marca la casilla
- **THEN** la barra de idioma muestra 6 de 6 créditos y "Completo", y el contador de la malla no cambia

#### Scenario: Recargar
- **WHEN** la casilla está marcada y el usuario recarga `avance.html`
- **THEN** la casilla sigue marcada

### Requirement: Estados de carga y error en Mi avance
`avance.html` SHALL mostrar un estado de carga mientras pide los datos. Si la API falla, SHALL mostrar un error con un botón "Reintentar".

#### Scenario: API caída
- **WHEN** `GET /api/requisitos` falla
- **THEN** se muestra "No pudimos cargar tu avance." con "Reintentar", y al reintentar con la API disponible se ven las barras

### Requirement: Navegación a Mi avance
La barra de navegación de `index.html`, `planificador.html`, `acceso.html` y `avance.html` SHALL incluir los enlaces "Malla", "Planificador" y "Mi avance", en ese orden. La página actual SHALL marcarse con `aria-current="page"`.

#### Scenario: Ir a Mi avance
- **WHEN** el usuario pulsa "Mi avance" en la malla
- **THEN** se abre `avance.html` con "Mi avance" marcado como página actual

#### Scenario: Ir al planificador
- **WHEN** el usuario pulsa "Planificador" en cualquier página
- **THEN** se abre `planificador.html` con "Planificador" marcado como página actual
