# malla-vista Specification

## Purpose

Muestra en el navegador la malla curricular por semestre con datos de la API y permite abrir el detalle de cada curso, como base visual sobre la que se agregan estados y caminos en los sprints siguientes.

## Requirements

### Requirement: Malla por semestre
La página `/` SHALL pedir `GET /api/cursos` y mostrar 10 columnas (series 100 a 500, semestres I y II), con cada curso en la columna de su `semestre`.

#### Scenario: Carga de la malla
- **WHEN** el usuario abre la URL pública del front
- **THEN** ve 10 columnas con los 62 cursos repartidos según su semestre

### Requirement: Créditos por semestre
El encabezado de cada semestre SHALL mostrar la suma de créditos de sus cursos no electivos más los de un solo electivo (el de más créditos), porque solo se lleva un electivo por semestre.

#### Scenario: Semestre con dos electivos
- **WHEN** se muestra el semestre VIII (19 créditos obligatorios, electivos IS-882 e IS-884 de 3 créditos)
- **THEN** su encabezado dice "22 créditos"

### Requirement: Tarjeta de curso
Cada tarjeta SHALL mostrar código, nombre y créditos, con el color de su tipo (general, específico, especialidad) acompañado de texto; los electivos SHALL tener borde punteado.

#### Scenario: Electivo
- **WHEN** se muestra IS-882
- **THEN** su tarjeta tiene borde punteado y el color de especialidad

### Requirement: Sin datos incrustados
El HTML y el JavaScript del front SHALL NOT contener datos de cursos; todo sale de la API.

#### Scenario: Revisión del HTML
- **WHEN** se busca un código de curso como `IS-281` en los archivos de `front/public/`
- **THEN** no aparece como dato (solo puede aparecer en pruebas o comentarios de ejemplo)

### Requirement: Estados de carga y error
Mientras se cargan los datos la página SHALL mostrar un estado de carga; si la API falla SHALL mostrar un mensaje de error con un botón "Reintentar" que vuelve a pedir los datos.

#### Scenario: API caída
- **WHEN** `GET /api/cursos` falla
- **THEN** se ve el mensaje de error y al pulsar "Reintentar" se vuelve a pedir el catálogo

### Requirement: Vista móvil
En pantallas angostas cada semestre SHALL mostrarse como un bloque plegable.

#### Scenario: Pantalla de teléfono
- **WHEN** la página se abre con un ancho de móvil
- **THEN** los semestres aparecen como bloques que se abren y cierran

### Requirement: Panel de detalle
Al hacer clic en una tarjeta SHALL abrirse un panel con créditos, horas (HT, HP, HL), prerrequisitos, mínimo de créditos si lo tiene y los cursos que desbloquea.

#### Scenario: Detalle de IS-281
- **WHEN** el usuario hace clic en IS-281
- **THEN** el panel muestra 3 créditos, HT 2, HP 0, HL 2, prerrequisito IS-182 y desbloquea IS-282, IS-286 e IS-381

#### Scenario: Mínimo de créditos
- **WHEN** el usuario abre IS-487
- **THEN** el panel muestra "Mínimo 85 créditos aprobados"

### Requirement: Cierre accesible del panel
El panel SHALL cerrarse con la tecla Esc o con el botón Cerrar, y el foco SHALL volver a la tarjeta que lo abrió. Esc SHALL cerrar también el panel colapsado y quitar la selección.

#### Scenario: Cerrar con Esc
- **WHEN** el panel de IS-281 está abierto y el usuario pulsa Esc
- **THEN** el panel se cierra y el foco queda en la tarjeta de IS-281

#### Scenario: Cerrar con Esc el panel colapsado
- **WHEN** el panel de IS-281 está colapsado y el usuario pulsa Esc
- **THEN** la pestaña desaparece, ninguna tarjeta queda resaltada ni atenuada y el foco queda en la tarjeta de IS-281

### Requirement: Colapsar el panel de detalle
El panel de detalle SHALL tener un botón "Colapsar panel". Al pulsarlo, el panel SHALL deslizarse hacia la derecha hasta salir de la pantalla, el fondo oscuro SHALL desaparecer y SHALL quedar una pestaña en el borde derecho con el código del curso seleccionado. La pestaña SHALL volver a expandir el panel. Colapsar y expandir no SHALL cambiar la selección ni su resaltado.

#### Scenario: Colapsar
- **WHEN** el detalle de IS-581 está abierto y el usuario pulsa "Colapsar panel"
- **THEN** el panel deja de verse, la malla se ve sin fondo oscuro y la cadena de IS-581 sigue resaltada
- **AND** en el borde derecho queda una pestaña con "IS-581"

#### Scenario: Expandir
- **WHEN** el panel de IS-581 está colapsado y el usuario pulsa la pestaña
- **THEN** el panel vuelve a verse con el detalle de IS-581

#### Scenario: Con teclado y lector de pantalla
- **WHEN** el usuario colapsa el panel con el teclado
- **THEN** el foco pasa a la pestaña, que se anuncia como botón para expandir el detalle de IS-581 con `aria-expanded="false"`
- **AND** al expandir, el foco vuelve al botón "Colapsar panel" y el contenido colapsado no se puede alcanzar con Tab

#### Scenario: Reducir movimiento
- **WHEN** el sistema pide reducir el movimiento y el usuario colapsa el panel
- **THEN** el panel se oculta sin animación

### Requirement: Selección con el panel colapsado
Con el panel colapsado, un clic en otra tarjeta SHALL seleccionarla y resaltar su cadena sin expandir el panel. La pestaña SHALL mostrar el código nuevo, y al expandir SHALL verse el detalle de ese curso. Al cerrar la selección, la próxima vez que se seleccione un curso el panel SHALL abrir expandido.

#### Scenario: Recorrer cadenas con el panel colapsado
- **WHEN** el panel de IS-581 está colapsado y el usuario hace clic en IS-281
- **THEN** se resalta la cadena de IS-281, el panel sigue colapsado y la pestaña muestra "IS-281"
- **AND** al pulsar la pestaña se ve el detalle de IS-281

#### Scenario: Después de cerrar abre expandido
- **WHEN** el panel está colapsado, el usuario pulsa Esc y luego hace clic en IS-182
- **THEN** el panel de IS-182 se abre expandido
