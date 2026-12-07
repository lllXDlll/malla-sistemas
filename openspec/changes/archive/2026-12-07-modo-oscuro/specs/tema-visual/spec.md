# Spec Delta: tema-visual

## Purpose

Permite al usuario elegir entre tema claro, oscuro o el del sistema para todo el front, guardando su preferencia en el navegador, sin cambiar el comportamiento ni los datos de la aplicación.

## ADDED Requirements

### Requirement: Selector de tema
Cada página del front SHALL mostrar en su barra superior un selector de tema con las opciones "Claro", "Oscuro" y "Sistema".

Requisitos de accesibilidad:
- El selector SHALL tener un nombre accesible ("Tema").
- El selector SHALL indicar a los lectores de pantalla cuál opción está activa.
- El selector SHALL poder usarse solo con teclado.

Elegir una opción SHALL cambiar el tema de la página al instante, sin recargarla.

#### Scenario: Cambiar a oscuro
- **WHEN** el usuario está en `/` con tema claro y elige "Oscuro"
- **THEN** la página pasa a colores oscuros sin recargar
- **AND** el selector marca "Oscuro" como opción activa

#### Scenario: Uso con teclado
- **WHEN** el usuario llega al selector con Tab y elige "Claro" con el teclado
- **THEN** la página pasa a tema claro y el foco sigue en el selector

### Requirement: Preferencia por defecto y modo Sistema
Si el usuario nunca eligió un tema, la preferencia SHALL ser "Sistema".

Con "Sistema":
- La página SHALL usar el tema oscuro cuando el navegador o el sistema operativo pidan colores oscuros (`prefers-color-scheme: dark`), y el claro en otro caso.
- La página SHALL seguir los cambios de esa preferencia mientras está abierta.

#### Scenario: Primera visita con sistema oscuro
- **WHEN** un usuario sin preferencia guardada abre el front en un navegador configurado en oscuro
- **THEN** ve el tema oscuro y el selector marca "Sistema"

#### Scenario: El sistema cambia con la página abierta
- **WHEN** la preferencia es "Sistema" y el sistema operativo pasa de claro a oscuro
- **THEN** la página pasa a tema oscuro sin recargar

#### Scenario: Preferencia explícita ignora al sistema
- **WHEN** la preferencia es "Claro" y el sistema operativo está en oscuro
- **THEN** la página se muestra en tema claro

### Requirement: Persistencia de la preferencia
La preferencia de tema SHALL guardarse en el navegador.

Alcance de la preferencia:
- SHALL aplicarse en todas las páginas del front.
- SHALL aplicarse en visitas posteriores.
- SHALL aplicarse con o sin sesión iniciada.

Restricciones:
- La preferencia SHALL NOT enviarse al back.
- La preferencia SHALL NOT mezclarse con el avance del usuario.
- Si el navegador no permite guardar, el selector SHALL seguir funcionando durante la visita actual.

#### Scenario: Preferencia entre páginas
- **WHEN** el usuario elige "Oscuro" en `/` y luego abre `planificador.html`
- **THEN** el planificador se muestra en tema oscuro con "Oscuro" marcado

#### Scenario: Preferencia tras recargar
- **WHEN** el usuario elige "Claro" y recarga la página
- **THEN** la página se muestra en tema claro

#### Scenario: Almacenamiento bloqueado
- **WHEN** el navegador no permite guardar y el usuario elige "Oscuro"
- **THEN** la página pasa a tema oscuro sin errores
- **AND** al recargar vuelve a la preferencia "Sistema"

### Requirement: Sin destello al cargar
La página SHALL mostrarse desde el primer pintado con el tema que corresponde a la preferencia guardada.

#### Scenario: Recarga en oscuro
- **WHEN** la preferencia es "Oscuro" y el usuario recarga cualquier página
- **THEN** el primer pintado ya tiene fondo oscuro, sin un instante de fondo claro

### Requirement: Contraste en ambos temas
En ambos temas, los textos SHALL cumplir contraste WCAG AA con su fondo: 4.5:1 en texto normal y 3:1 en texto grande y componentes de interfaz.

Las tarjetas, etiquetas de tipo, diálogos, paneles, formularios y mensajes de carga, vacío y error SHALL usar los colores del tema activo.

#### Scenario: Diálogo en oscuro
- **WHEN** el tema es oscuro y se abre el aviso al desmarcar
- **THEN** el diálogo y su fondo usan colores oscuros y sus textos cumplen contraste AA

### Requirement: Señales de estado y líneas en ambos temas
Las tarjetas de curso SHALL conservar el mismo ícono y texto de estado en ambos temas; solo cambian los colores.

Las líneas de la malla SHALL distinguirse del fondo y entre sí: normal, cadena, atenuada, aprobada, "Se habilita" (gruesa) y bloqueo (discontinua).

#### Scenario: Tarjeta aprobada en oscuro
- **WHEN** el tema es oscuro y un curso está aprobado
- **THEN** su tarjeta muestra check_circle y "Aprobado" con colores verdes oscuros que cumplen contraste AA

#### Scenario: Línea "Se habilita" en oscuro
- **WHEN** el tema es oscuro y el usuario aprueba un curso que habilita a otro
- **THEN** la línea hacia el curso habilitado se ve verde, gruesa y más llamativa que las líneas normales sobre el fondo oscuro

### Requirement: Tema claro y comportamiento sin cambios
Con tema claro, cada página SHALL verse igual que antes de este cambio.

Cambiar de tema SHALL NOT alterar:
- Datos.
- Selección.
- Filtros.
- Estado de los cursos.
- Sesión.
- Ninguna petición a la API.

#### Scenario: Cambiar tema con un curso seleccionado
- **WHEN** hay un curso seleccionado, un filtro activo y el usuario cambia a "Oscuro"
- **THEN** la selección, el filtro y el resaltado de cadena se mantienen
- **AND** no se hace ninguna petición nueva a `/api/*`
