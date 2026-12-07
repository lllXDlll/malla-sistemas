# respaldo-avance Specification

## Purpose

Permite al estudiante guardar una copia de su avance en un archivo y restaurarla después, en el mismo navegador o en otro, con sesión o sin ella.

## Requirements

### Requirement: Sección de respaldo en Mi avance
`avance.html` SHALL tener la sección "Respaldo de tu avance", adaptada de `stitch/mi_avance`, con los botones "Exportar" e "Importar" y una región de estado legible por lector de pantalla para el resultado.

#### Scenario: Ver la sección
- **WHEN** el usuario abre Mi avance
- **THEN** ve "Respaldo de tu avance" con los botones "Exportar" e "Importar"

### Requirement: Exportar el avance
"Exportar" SHALL descargar el archivo `avance-malla.json` con el objeto `{ "progreso": [{ "codigo", "estado" }] }`. El archivo SHALL incluir solo los cursos aprobados y desaprobados, ordenados por código, del avance que la página está usando (el de la cuenta con sesión, el del invitado sin ella).

#### Scenario: Exportar dos cursos
- **WHEN** con IS-181 aprobado y MA-181 desaprobado, el usuario pulsa "Exportar"
- **THEN** se descarga `avance-malla.json` con `{"progreso":[{"codigo":"IS-181","estado":"aprobado"},{"codigo":"MA-181","estado":"desaprobado"}]}`

#### Scenario: Sin avance
- **WHEN** sin cursos marcados, el usuario pulsa "Exportar"
- **THEN** se descarga el archivo con `{"progreso":[]}`

### Requirement: Importar el avance
"Importar" SHALL leer un archivo elegido por el usuario y reemplazar el avance actual por el del archivo, aplicando la regla R14. Los cursos que no están en el archivo SHALL quedar pendientes. Exportar e importar el mismo archivo SHALL dejar el mismo estado.

#### Scenario: Ida y vuelta
- **WHEN** el usuario exporta su avance, cambia algunos cursos e importa el archivo exportado
- **THEN** el avance vuelve a ser exactamente el exportado

#### Scenario: Con sesión
- **WHEN** con sesión, el usuario importa un archivo
- **THEN** cada curso que cambia se guarda en la cuenta y, al abrir la malla en otro navegador con la misma cuenta, se ve el avance importado

### Requirement: Informe de la importación
Tras importar, la región de estado SHALL decir cuántos cursos se importaron. Los códigos que no existen en el plan SHALL ignorarse y nombrarse ("Se ignoraron: XX-999"). Los cursos que quedan pendientes por R14 SHALL nombrarse ("Quedaron pendientes: …").

#### Scenario: Código inexistente
- **WHEN** el archivo trae IS-181 aprobado y XX-999 aprobado
- **THEN** IS-181 queda aprobado y el mensaje dice "Se importó 1 curso. Se ignoraron: XX-999"

#### Scenario: Curso sin sus requisitos
- **WHEN** el archivo trae IS-281 aprobado pero no IS-182
- **THEN** IS-281 queda pendiente y el mensaje lo nombra en "Quedaron pendientes"

### Requirement: Archivo no válido
Si el archivo no es JSON o no tiene la forma del respaldo, la importación SHALL rechazarse con el mensaje "El archivo no es un respaldo válido." y el avance no SHALL cambiar. Una fila con un estado distinto de `aprobado` o `desaprobado` SHALL ignorarse y nombrarse como un código ignorado.

#### Scenario: Archivo de texto
- **WHEN** el usuario importa un archivo que no es JSON
- **THEN** ve "El archivo no es un respaldo válido." y su avance sigue igual

### Requirement: Guardado fallido al importar
Si con sesión falla el guardado de algún curso, la página SHALL avisar del error y mostrar el avance que quedó guardado en la cuenta.

#### Scenario: Sesión vencida al importar
- **WHEN** la sesión vence mientras se importa
- **THEN** se ve el aviso de error y la página muestra el avance que la cuenta tiene guardado
