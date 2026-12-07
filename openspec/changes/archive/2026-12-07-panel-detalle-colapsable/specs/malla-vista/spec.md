# Spec Delta: malla-vista

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Cierre accesible del panel
El panel SHALL cerrarse con la tecla Esc o con el botón Cerrar, y el foco SHALL volver a la tarjeta que lo abrió. Esc SHALL cerrar también el panel colapsado y quitar la selección.

#### Scenario: Cerrar con Esc
- **WHEN** el panel de IS-281 está abierto y el usuario pulsa Esc
- **THEN** el panel se cierra y el foco queda en la tarjeta de IS-281

#### Scenario: Cerrar con Esc el panel colapsado
- **WHEN** el panel de IS-281 está colapsado y el usuario pulsa Esc
- **THEN** la pestaña desaparece, ninguna tarjeta queda resaltada ni atenuada y el foco queda en la tarjeta de IS-281
