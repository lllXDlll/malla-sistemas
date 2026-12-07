# Design

## Context

- **Front:** la aplicación ya separa `dominio/` (puro), `aplicacion/` (recibe repositorios), `infraestructura/` (API y localStorage) y `ui/` (DOM sin `fetch`). Cada página tiene su raíz de composición: `main.js` para la malla y `avance-main.js` para Mi avance.
- **Marcador de estados:** `aplicacion/marcar-estado.js` carga el avance (local o remoto, misma interfaz `listar/guardar/quitar`) y lo normaliza con `normalizarEstados` (R14).
  - Su `modelo()` trae `evaluaciones` con `situacion`, `desaprobado`, `opcional` y `motivos`.
  - `opcional` ya se calcula (D10 pasa), pero ninguna pantalla lo muestra.
- **Back:** el módulo `progreso` tiene listar, guardar y quitar, y depende de `catalogo` y `cuentas` por sus `index.js`.
  - `catalogo.existenCursos(codigos)` ya resuelve una lista de códigos en una consulta con `json_each(?)`.
  - D1 admite como máximo 100 parámetros enlazados por consulta, así que una inserción con `VALUES (?, ?, ?, ?)` por fila no alcanza para 62 cursos.
- **Router del back:** cuando varias rutas coinciden con una dirección y ninguna admite el método, el `Allow` del 405 junta los métodos de todas. `/api/progreso/importar` coincide también con `/api/progreso/:codigo`.
- **Stitch:** existen `planificador_de_matr_cula`, `malla_subir_avance`, la sección de respaldo de `mi_avance` y el buscador con chips de `malla_curricular`.
  - Su `#btn-clear-filters` ya se usa como "Limpiar" desde el Sprint 4.
  - El chip "Extracurricular" se quita (`front/AGENTS.md`).
- **Despliegue:** solo por MCP. El back se sube completo (todos los archivos de `back/src/`) con el procedimiento B; el front, con el manifiesto de assets del procedimiento F.

## Goals / Non-Goals

**Goals:**

- Reglas nuevas como funciones puras con pruebas de `docs/02` (D17 a D21, D34) antes del código.
- Reusar el marcador de estados en las tres páginas: el planificador y Mi avance usan el mismo avance (y la misma R14) que la malla.
- Importación del back en 2 consultas D1 como máximo, sin importar cuántas filas lleguen.

**Non-Goals:**

- Guardar la carga, la casilla "invicto", la búsqueda o el filtro.
- Una pantalla de importación con vista previa o con fusión. Importar un respaldo reemplaza el avance.
- Cambios en el esquema de D1.

## Decisions

### D1. Funciones de dominio

- **`dominio/carga.js` → `validarCarga(cursos, estados, seleccion, { invicto })`** (R11). Devuelve `{ total, maximo, errores, avisos, noExonerables }`.
  - Usa `evaluarMalla` para saber qué está habilitado.
  - Errores en este orden: `no_habilitado` (uno por curso, en el orden de la selección), `excede_maximo` y `mas_de_un_electivo` (con los códigos ordenados).
  - Constantes exportadas `MAXIMO_NORMAL = 22`, `MAXIMO_INVICTO = 26` y `MINIMO = 12`, para que la UI no repita números.
- **`dominio/busqueda.js`:**
  - `normalizarTexto(texto)`: minúsculas, sin tildes (NFD sin marcas) y sin espacios a los lados.
  - `coincideCurso(curso, { texto, filtro })`: el texto se busca en el código y en el nombre. El filtro es `todos`, `electivo` o un tipo.
- **`dominio/respaldo.js`:**
  - `crearRespaldo(estados)`: arma `{ progreso: [...] }` ordenado por código, solo con `aprobado` y `desaprobado`.
  - `leerRespaldo(cursos, datos)`: devuelve `{ valido, estados, ignorados }`.
  - `valido` es `false` si `datos` no es un objeto o si `progreso` no es una lista.
  - Una fila con un código inexistente, un estado no válido o un formato raro va a `ignorados`. Un código repetido cuenta en su primera fila.
  - El JSON se parsea en la UI. El dominio recibe el objeto ya leído, sin `JSON.parse`, para no lanzar errores.

Alternativa descartada: meter la búsqueda en `ui/malla.js`. Quitar tildes es una regla que se prueba mejor como función pura.

### D2. Planificador

- **`aplicacion/armar-carga.js` → `crearArmadorCarga({ cursos, estados })`.** Mantiene la selección y la casilla en memoria. Expone:
  - `disponibles()`: cursos habilitados no aprobados y no elegidos, en orden de semestre y código, con `opcional`.
  - `agregar(codigo)`, `quitar(codigo)` y `cambiarInvicto(valor)`.
  - `resumen()`: la salida de `validarCarga` más la lista elegida.
- **Raíz `planificador-main.js`:** obtiene la sesión, carga el catálogo y lee el avance con `progreso.listar()`. Lo normaliza con `normalizarEstados` solo en memoria y entrega esos estados al armador.
  - No usa el marcador: `marcador.cargar` guarda la limpieza de R14, y el planificador no debe escribir nada.
  - Ningún componente del planificador recibe un repositorio de escritura: es imposible que guarde algo.
- **`ui/planificador.js`:**
  - Pinta las dos listas con plantillas de la exportación de Stitch, el estado vacío, el total y el máximo.
  - Muestra los mensajes en las regiones `alert-max`, `alert-min` y `alert-course` de Stitch, más una región nueva para el electivo.
  - Los textos salen de una función pura `textoMensajeCarga(error)` que se prueba con `node --test`.
  - Botones "Agregar" y "Quitar" con `aria-label` que nombra el curso.
  - Etiquetas "No exonerable" (en la carga) y "Opcional" (en la lista).

### D3. "Opcional" en la malla

`ui/malla.js` agrega al pie de la tarjeta un texto "Opcional" cuando `evaluacion.opcional` es verdadero. No cambia colores ni la prioridad de estilos del Sprint 4.

### D4. Buscar y filtrar

- **`index.html`:** el buscador y los chips de `stitch/malla_curricular` van en la franja de la leyenda. El botón "Limpiar" ya está ahí. El estado "sin resultados" de `stitch/malla_estados_de_la_p_gina` va oculto dentro de `#malla`.
- **`ui/malla.js` → `filtrar({ texto, filtro })`:**
  - Pone `hidden` en las tarjetas de escritorio y de móvil que no coinciden, y muestra u oculta el estado sin resultados.
  - Devuelve cuántos cursos coinciden.
  - Las columnas de semestre se quedan; en móvil, un bloque sin coincidencias se oculta entero.
- **`ui/lineas-svg.js`:** ya salta las aristas cuya tarjeta no está en la columna. Ahora también salta las aristas con una tarjeta oculta (`hidden`), y `main.js` llama a `redibujar()` tras filtrar.
- **`main.js`:** guarda `busqueda = { texto, filtro }`. `limpiar()` lo vuelve a `{ texto: '', filtro: 'todos' }` y vacía el input.

### D5. Respaldo en Mi avance

- **`aplicacion/importar-avance.js` → `importarAvance({ cursos, estadosActuales, progreso, respaldo })`:**
  1. Lee el respaldo con `leerRespaldo`.
  2. Aplica `normalizarEstados` (R14).
  3. Calcula la diferencia con el avance actual y la aplica con el repositorio: `guardar` para lo que cambia y `quitar` para lo que pasa a pendiente.
  4. Devuelve `{ estados, importados, ignorados, pendientes }`. `pendientes` son las filas del archivo que R14 dejó en pendiente.
  - Con sesión, cada diferencia es un PUT o un DELETE. Como mucho son 62 peticiones, y solo las de los cursos que cambian.
  - Si una falla, la excepción sube. `avance-main.js` muestra el error y vuelve a cargar el avance de la cuenta.
- **`ui/respaldo.js`:**
  - Descarga `avance-malla.json` con un `Blob` y un enlace temporal.
  - Lee el archivo elegido con `File.text()` dentro de un `<input type="file" accept="application/json,.json">` oculto.
  - Arma el mensaje con `textoInformeImportacion` (pura y probada): "Se importó 1 curso", "Se importaron N cursos", "Se ignoraron: …" y "Quedaron pendientes: …".

Alternativa descartada: usar `POST /api/progreso/importar` para el respaldo con sesión. Ese endpoint solo agrega y nunca cambia ni quita, así que no restaura un estado.

### D6. Subir el avance del invitado

- **Back:**
  - `application/importar-progreso.js` valida el cuerpo (D7), deduplica por código quedándose con la primera fila y llama a `catalogo.existenCursos` (consulta 1).
  - Si quedan filas válidas, llama a `repositorio.insertarNuevos({ usuarioId, filas, actualizadoEn })` (consulta 2) con una sola sentencia:

    ```sql
    INSERT INTO progreso (usuario_id, curso_codigo, estado, actualizado_en)
    SELECT ?, json_extract(value, '$.codigo'), json_extract(value, '$.estado'), ?
    FROM json_each(?) WHERE true
    ON CONFLICT (usuario_id, curso_codigo) DO NOTHING
    ```

  - `agregados` sale de `meta.changes`. Son 3 parámetros sin importar cuántas filas lleguen. El `WHERE true` evita la ambigüedad de SQLite entre `SELECT` y `ON CONFLICT`.
  - Rutas: `POST /api/progreso/importar`, resolviendo la sesión antes de leer el cuerpo, como las demás rutas del módulo.
- **Front:**
  - `progreso-remoto.importar(filas)` llama al endpoint.
  - `progreso-local.vaciar()` borra la clave del invitado.
  - `aplicacion/subir-avance.js` expone:
    - `contarPendientesDeSubir(cursos, local)`: N después de `normalizarEstados`.
    - `subirAvance({ cursos, local, remoto })`: lee los dos avances, junta `{ ...local, ...cuenta }`, normaliza, se queda con los códigos que la cuenta no tenía y que siguen marcados, llama a `remoto.importar` y, si no falla, `local.vaciar()`.
  - `ui/subir-avance.js` es el diálogo de `stitch/malla_subir_avance` (`<dialog>` con `#btn-sync-later` y `#btn-sync-now`, Esc = "Ahora no").
  - `main.js` lo pregunta después de cargar la malla con sesión. Si se sube, recarga el avance con `marcador.cargar(cursos)`.
  - "Ahora no" guarda una marca en sessionStorage (`malla-sistemas:subida-pospuesta`) mediante un adaptador pequeño en `infraestructura/`, porque la UI no toca el almacenamiento.

Alternativa descartada: hacer la fusión y R14 en el back. `docs/04-API.md` decide que el back no revisa coherencia, y el front ya tiene `normalizarEstados`.

### D7. Validación de la importación en el back

El back responde 400 (`ErrorValidacion`) en estos casos:

- `progreso` no es una lista.
- `progreso` tiene más de 100 filas. El límite es holgado para 62 cursos y frena cuerpos absurdos. Se anota en `docs/04-API.md`.
- Una fila no es un objeto con `codigo` de texto.
- Un `estado` no pasa por `validarEstado`.

No escribe nada si el cuerpo falla.

### D8. Navegación

El enlace "Planificador" se agrega entre "Malla" y "Mi avance" en las cuatro páginas. El comentario "Planificador se agrega en el sprint en que exista su página" se quita.

### D9. Pruebas

- **Front:**
  - Dominio: D17 a D21 y D34, búsqueda (D4: "tesis", "METODOS", electivos, combinados) y respaldo (ida y vuelta, ignorados, inválidos).
  - Aplicación: armador, importar avance con un progreso falso que registra llamadas, y subir avance (cuenta manda, fila incoherente, error que no vacía lo local).
  - Infraestructura: `vaciar` e `importar`.
  - UI: textos de mensajes e informe.
- **Back:** importar con el D1 falso que cuenta consultas (2 como máximo), con duplicados, inexistentes, 400, 401 antes del cuerpo y 405 con `Allow: DELETE, POST, PUT`.
- **Chrome sin interfaz**, contra un servidor estático con API simulada, con los escenarios de las specs de planificador, búsqueda, respaldo y subida, en escritorio y en móvil.

## Risks / Trade-offs

- [Importar un respaldo con sesión hace muchas peticiones] → Solo se envían las diferencias. Si alguna falla, se recarga el avance de la cuenta para que la pantalla diga la verdad.
- [`json_each` con `ON CONFLICT` en D1] → Es SQLite estándar y `existenCursos` ya usa `json_each`. Se verifica con `curl` y con `d1_studio` (lectura) después del despliegue.
- [Ocultar tarjetas cambia la altura de las columnas y descoloca las líneas] → `lineas-svg` ya se redibuja con `ResizeObserver`, y `main.js` lo llama tras filtrar.
- [El back se sube completo por MCP y es un envío grande] → Se parte en lotes generados por script que verifican el SHA de cada archivo, como en el Sprint 3.
- [La pregunta de subir puede molestar] → Sale solo si hay cursos marcados como invitado. "Ahora no" la calla en esa pestaña, y subir vacía lo local, así que no vuelve.

## Migration Plan

1. Pruebas y código por grupo, con commit y push por grupo.
2. Procedimiento B (back con `importar`). Verificación con `curl -i`: 401 sin cookie, 200 con un código inexistente en `ignorados` y 405 con `Allow`.
3. Procedimiento F (front completo). Comparación de los hashes públicos con los locales.
4. Demo del usuario en la URL pública.
5. Vuelta atrás: volver a subir la versión anterior del Worker afectado. No hay migraciones de D1 que revertir.
