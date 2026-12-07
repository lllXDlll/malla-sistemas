# Spec Delta: barra-superior

## Purpose

Mantiene quieta la barra superior común de `index.html`, `planificador.html`, `avance.html` y `acceso.html` mientras la página carga y al pasar de una a otra. Todos sus elementos aparecen en su lugar desde el primer pintado.

## ADDED Requirements

### Requirement: Elementos presentes desde el primer pintado
En el primer pintado de cada página, la barra superior SHALL mostrar:
- El título.
- La navegación.
- El selector de tema con sus tres opciones.
- En las páginas que la tienen (`index.html`, `planificador.html` y `avance.html`), la zona de sesión con el último estado recordado.

Esos elementos no SHALL esperar a los módulos JavaScript ni a la API para aparecer. La única excepción es corregir la sesión si `GET /api/me` contradice el estado recordado.

#### Scenario: Selector de tema sin JavaScript
- **WHEN** se carga cualquiera de las 4 páginas con los módulos JavaScript bloqueados
- **THEN** la barra muestra el selector de tema con "Claro", "Oscuro" y "Sistema"

#### Scenario: Opción activa en el primer pintado
- **WHEN** la preferencia guardada es "Oscuro" y se abre `/planificador.html`
- **THEN** desde el primer pintado el selector marca "Oscuro" como activa, con el mismo aspecto que después de cargar los módulos

### Requirement: Navegación inmóvil durante la carga
En cualquier ancho de ventana, la navegación (Malla, Planificador, Mi avance) SHALL quedar en la misma posición desde el primer pintado hasta que termina la carga. No SHALL moverse cuando:
- Cambia el contenido de la zona de sesión.
- Cambia el contador de créditos.
- Se monta el selector de tema.

#### Scenario: Visita como invitado
- **WHEN** un invitado abre `/` con la ventana a 1400 px
- **THEN** la posición horizontal de la navegación es la misma en todos los cuadros, desde el primer pintado hasta 4 segundos después

#### Scenario: Cambio de página con sesión
- **WHEN** un usuario con sesión pasa de `/` a `/planificador.html` y luego a `/avance.html` con la ventana a 1400 px
- **THEN** en cada página la navegación no cambia de posición durante la carga
- **AND** el nombre y "Cerrar sesión" se ven desde el primer pintado

#### Scenario: Ventana angosta
- **WHEN** un invitado abre `/` con la ventana a 768 px
- **THEN** la barra se acomoda en varias líneas como hoy y ningún elemento cambia de posición durante la carga

#### Scenario: Página de acceso
- **WHEN** se abre `/acceso.html` con la ventana a 1400 px
- **THEN** la navegación y el selector de tema no cambian de posición durante la carga

### Requirement: Contador de créditos con ancho reservado
El contador "Créditos aprobados: N" SHALL reservar el ancho de un valor de 3 dígitos, para que actualizar N no cambie el ancho de la barra.

#### Scenario: El contador se actualiza
- **WHEN** la malla carga un avance con 128 créditos aprobados
- **THEN** el contador pasa de "0" a "128" sin cambiar su ancho

### Requirement: Sin corrimiento por la barra de desplazamiento
La página SHALL reservar siempre el espacio de la barra de desplazamiento vertical, para que su aparición no cambie el ancho de la barra superior ni del contenido.

#### Scenario: La malla se vuelve más alta que la ventana
- **WHEN** se abre `/` con la ventana a 1400 x 900 y la malla termina de dibujarse
- **THEN** el ancho de la barra superior es el mismo en el primer pintado y al final de la carga

### Requirement: Aspecto y comportamiento sin cambios
La barra superior SHALL conservar:
- Sus textos, colores, íconos y el orden de sus elementos.
- El comportamiento de la navegación, del selector de tema y de la sesión.

En ventanas angostas SHALL seguir acomodándose en varias líneas como hoy.

#### Scenario: Selector de tema
- **WHEN** el usuario elige "Claro", "Oscuro" o "Sistema"
- **THEN** el tema cambia igual que antes, se guarda la preferencia y se emite el evento de cambio de tema

#### Scenario: Pruebas existentes
- **WHEN** se ejecuta `npm test` en la raíz del repositorio
- **THEN** todas las pruebas del back y del front pasan
