# busqueda-malla Specification

## Purpose

Permite encontrar rápido un curso en la malla buscándolo por código o nombre, o filtrando por tipo o por electivo, sin perder su lugar en la malla.

## Requirements

### Requirement: Buscar por código o nombre
La malla SHALL tener un buscador "Buscar curso", adaptado de `stitch/malla_curricular`, que deja visibles solo los cursos cuyo código o nombre contiene el texto escrito. La búsqueda SHALL ignorar mayúsculas, tildes y espacios al inicio o al final.

#### Scenario: Buscar tesis
- **WHEN** el usuario escribe "tesis"
- **THEN** solo quedan visibles IS-482 e IS-581 (IS-582 se llama "Trabajo de investigación")

#### Scenario: Sin tildes ni mayúsculas
- **WHEN** el usuario escribe "METODOS"
- **THEN** queda visible IS-385 "Métodos numéricos"

#### Scenario: Por código
- **WHEN** el usuario escribe "is-28"
- **THEN** quedan visibles los cursos cuyo código empieza con IS-28

### Requirement: Filtrar por tipo o electivo
La malla SHALL tener los filtros Todos, Electivos, General, Específico y Especialidad, uno activo a la vez, marcado con `aria-pressed`. No SHALL tener filtro de extracurriculares. El filtro SHALL combinarse con la búsqueda.

#### Scenario: Electivos
- **WHEN** el usuario elige "Electivos"
- **THEN** quedan visibles los 6 electivos: IS-882, IS-883, IS-884, IS-885, IS-886 e IS-888

#### Scenario: Búsqueda y filtro juntos
- **WHEN** con "Especialidad" activo, el usuario escribe "tesis"
- **THEN** no queda ningún curso visible, porque IS-482 e IS-581 son específicos

### Requirement: Ocultar lo que no coincide
Los cursos que no coinciden SHALL ocultarse, no atenuarse, en escritorio y en móvil. Las líneas de prerrequisitos SHALL dibujarse solo entre tarjetas visibles. Las columnas y los encabezados de semestre SHALL quedarse en su lugar.

#### Scenario: Líneas con búsqueda
- **WHEN** el usuario escribe "tesis"
- **THEN** se ve la línea IS-482→IS-581 y ninguna línea llega a una tarjeta oculta

### Requirement: Sin resultados
Si ningún curso coincide, la malla SHALL mostrar un estado "sin resultados", adaptado de `stitch/malla_estados_de_la_p_gina`, con un botón para quitar la búsqueda y el filtro.

#### Scenario: Texto sin coincidencias
- **WHEN** el usuario escribe "zzz"
- **THEN** se ve el estado sin resultados y, al pulsar su botón, vuelven a verse los 62 cursos

### Requirement: Limpiar también quita la búsqueda
El botón "Limpiar" de la malla SHALL borrar el texto del buscador y volver al filtro Todos, además de lo que ya quita (verde pasajero, simulación y selección). No cambia estados.

#### Scenario: Limpiar con búsqueda
- **WHEN** con "tesis" escrito y "Electivos" activo, el usuario pulsa "Limpiar"
- **THEN** el buscador queda vacío, "Todos" activo y se ven los 62 cursos

### Requirement: La búsqueda no se guarda
La búsqueda y el filtro SHALL vivir solo en la página: al recargar, la malla vuelve a mostrar todos los cursos.

#### Scenario: Recargar
- **WHEN** con "tesis" escrito, el usuario recarga la página
- **THEN** el buscador está vacío y se ven los 62 cursos
