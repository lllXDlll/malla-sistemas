# Tasks

## 1. Dominio (5.1, 5.2)

- [x] 1.1 Escribir las pruebas D17, D18, D19, D20, D21 y D34 en el nuevo `front/test/dominio/carga.test.js`, con `catalogo-prueba.js`. Verificar con `npm test -w front` que las 6 fallan y mostrar la salida al usuario. D09 y D10 ya existen y siguen pasando.
- [x] 1.2 Crear `dominio/carga.js` con `validarCarga` y sus constantes (design D1). Verificar que D17 a D21 y D34 pasan con el orden exacto de errores, avisos y no exonerables. Sumar pruebas para:
  - Una selección vacía da total 0, sin errores y con el aviso `bajo_minimo`.
  - Un curso desaprobado habilitado no da `no_habilitado`.
  - Un código desconocido da `no_habilitado` sin lanzar errores.
- [x] 1.3 Crear `dominio/busqueda.js` (`normalizarTexto`, `coincideCurso`) y `dominio/respaldo.js` (`crearRespaldo`, `leerRespaldo`), según design D1. Verificar con pruebas, usando `cursos.json` del catálogo real cuando el caso nombre cursos reales:
  - Búsqueda: "tesis" da IS-482 e IS-581; "METODOS" da IS-385; "is-28" da IS-281, IS-282, IS-283 e IS-286; el filtro `electivo` da 6 cursos; "tesis" con `especialidad` no da ninguno.
  - Respaldo: crear y leer el mismo objeto devuelve los mismos estados; XX-999 y un estado `pendiente` van a `ignorados`; un código repetido cuenta su primera fila; `null`, una lista o `{ progreso: 3 }` dan `valido: false`.
- [x] 1.4 Commit y push del grupo.

## 2. Planificador y "Opcional" (5.3: HU10, HU11, HU12)

- [x] 2.1 Crear `aplicacion/armar-carga.js` (design D2). Verificar con pruebas:
  - `disponibles()` sin avance no incluye IS-282, incluye MA-181 y excluye lo elegido.
  - Agregar y quitar MA-181 cambia el total de 0 a 5 y de vuelta a 0.
  - La carga de 23 créditos da `excede_maximo` y, con `cambiarInvicto(true)`, no da errores.
  - El armador no recibe ningún repositorio de progreso.
- [x] 2.2 Copiar `stitch/planificador_de_matr_cula/code.html` a `front/public/planificador.html`:
  - Usar `js/tailwind-config.js` en lugar de la configuración repetida.
  - Quitar los datos de ejemplo y dejar plantillas vacías.
  - Navegación Malla, Planificador y Mi avance, con `aria-current` en Planificador.
  - Barra de sesión con los `data-sesion-*`.
  - Estados de carga y error con "Reintentar".
  - Casilla "Fui invicto el semestre anterior" con su `<label>`.
  - Regiones de mensajes `alert-max`, `alert-min` y `alert-course`, más la del electivo.

  Crear `ui/planificador.js` y `js/planificador-main.js`. Verificar con pruebas de `textoMensajeCarga`: "Excede el máximo de 22", "Excede el máximo de 26", "Por debajo del mínimo de 12 créditos", "IS-282 no está habilitado" y "Solo puedes llevar un electivo por semestre".
- [x] 2.3 Agregar el enlace "Planificador" entre "Malla" y "Mi avance" en `index.html`, `acceso.html` y `avance.html`, y quitar el comentario que lo anunciaba (design D8). En `ui/malla.js`, mostrar "Opcional" en los electivos con `opcional` (design D3). Verificar con una prueba que una tarjeta con `opcional` muestra "Opcional" y que sin él no lo muestra.
- [x] 2.4 Verificar en Chrome sin interfaz, contra el servidor estático con la API simulada:
  - Sin avance, la lista no tiene IS-282.
  - La carga de 23 créditos muestra "Excede el máximo de 22", y al marcar invicto el máximo pasa a 26 y el error desaparece.
  - Con 126 créditos aprobados, IS-882 e IS-884 juntos muestran el mensaje del electivo.
  - IS-482 en la carga muestra "No exonerable".
  - Con 3 electivos aprobados, IS-885 muestra "Opcional" en la lista y en la malla.
  - Ninguna petición PUT, POST ni DELETE sale del planificador.
  - Al recargar, la carga está vacía.
  - Error de la API con "Reintentar".
  - Vista móvil revisada.
  - Sin errores de consola.
- [x] 2.5 Actualizar `docs/01-ARQUITECTURA.md` (árbol con `planificador.html`, `planificador-main.js`, `carga.js`, `busqueda.js`, `respaldo.js`, `armar-carga.js` y `ui/planificador.js`) y la tabla de colores de `front/AGENTS.md` (sin "Camino abierto" y con el verde fijo de los aprobados del Sprint 4). Verificar que `npm test` pasa. Commit y push del grupo.

## 3. Buscar y filtrar (5.6: HU04)

- [x] 3.1 En `index.html`, agregar el buscador "Buscar curso" y los chips Todos, Electivos, General, Específico y Especialidad de `stitch/malla_curricular`, sin "Extracurricular", y el estado "sin resultados" de `stitch/malla_estados_de_la_p_gina` con su botón. En `ui/malla.js`, agregar `filtrar({ texto, filtro })` (design D4). En `ui/lineas-svg.js`, saltar aristas con una tarjeta oculta. Verificar con pruebas:
  - `estiloArista` y el armado de aristas no cambian.
  - Una función pura que decide qué aristas se dibujan descarta las que tienen un extremo oculto.
- [x] 3.2 En `main.js`, conectar el buscador (evento `input`), los chips (`aria-pressed`, uno a la vez), el botón de "sin resultados" y "Limpiar" (también borra la búsqueda y vuelve a Todos), con `lineas.redibujar()` tras filtrar. Verificar en Chrome sin interfaz:
  - "tesis" deja visibles solo IS-482 e IS-581, con la línea IS-482→IS-581 y sin líneas hacia tarjetas ocultas.
  - "METODOS" muestra IS-385.
  - "Electivos" deja 6 cursos.
  - "tesis" con "Especialidad" muestra "sin resultados", y su botón devuelve los 62 cursos.
  - "Limpiar" vacía el buscador y activa "Todos".
  - Al recargar se ven los 62 cursos.
  - En móvil, los bloques sin coincidencias se ocultan.
  - Las pruebas de Chrome del Sprint 4 (25 chequeos) siguen pasando.
  - Sin errores de consola.
- [x] 3.3 Verificar que `npm test` pasa. Commit y push del grupo.

## 4. Exportar e importar (5.5: HU08)

- [x] 4.1 Crear `aplicacion/importar-avance.js` (design D5). Verificar con pruebas, usando un progreso falso que registra llamadas:
  - Importar lo exportado no hace ninguna llamada.
  - Un curso nuevo hace `guardar`, y uno que ya no está hace `quitar`.
  - IS-281 sin IS-182 queda en `pendientes` y no se guarda.
  - XX-999 va a `ignorados`.
  - Un respaldo no válido lanza el error "El archivo no es un respaldo válido." sin llamar al progreso.
  - Si `guardar` falla, el error sube.
- [x] 4.2 En `avance.html`, agregar la sección "Respaldo de tu avance" de `stitch/mi_avance`, con "Exportar", "Importar", el `<input type="file">` oculto y la región `role="status"`. Crear `ui/respaldo.js` con `textoInformeImportacion` y conectarlo en `avance-main.js`; tras importar, se vuelven a pintar las barras. Verificar con pruebas de `textoInformeImportacion`:
  - "Se importó 1 curso. Se ignoraron: XX-999".
  - "Se importaron 3 cursos".
  - "Quedaron pendientes: IS-281".
- [x] 4.3 Verificar en Chrome sin interfaz:
  - Exportar con IS-181 aprobado y MA-181 desaprobado descarga `avance-malla.json` con el contenido exacto de la spec.
  - Cambiar el avance e importar ese archivo lo deja igual, también en la malla.
  - Un archivo con XX-999 muestra "Se ignoraron: XX-999".
  - Un archivo de texto muestra "El archivo no es un respaldo válido." y no cambia nada.
  - Con sesión simulada, la importación envía solo los PUT y DELETE de los cursos que cambian. Si uno responde 401, se ve el error y la página muestra lo guardado.
  - Sin errores de consola.
- [x] 4.4 Verificar que `npm test` pasa. Commit y push del grupo.

## 5. Importar en el back (5.4: HU20, API)

- [x] 5.1 Escribir en `back/test/progreso/` las pruebas de `POST /api/progreso/importar` (design D6, D7). Verificar con `npm test -w back` que fallan:
  - Agrega solo lo nuevo y no cambia lo existente.
  - XX-999 va a `ignorados`.
  - Una lista vacía da `agregados: 0` sin consulta de inserción.
  - Un código repetido cuenta su primera fila.
  - 400 por un estado `pendiente`, por `progreso` que no es lista, por 101 filas o por una fila sin `codigo`.
  - 401 sin sesión, antes de leer el cuerpo.
  - Como máximo 2 consultas a D1 con 10 filas.
  - 405 con `Allow: DELETE, POST, PUT` en `GET /api/progreso/importar`.
- [x] 5.2 Implementar `application/importar-progreso.js`, `insertarNuevos` en el repositorio D1 (una sentencia con `json_each`) y la ruta en `http/rutas.js` y en el `index.js` del módulo. Verificar que pasan las pruebas nuevas y las 101 anteriores. Agregar a `docs/04-API.md` el límite de 100 filas y el 400 por filas no válidas.
- [x] 5.3 Desplegar el back (procedimiento B), en lotes que verifiquen el SHA de cada archivo. Verificar:
  - El subdominio del back sigue desactivado.
  - `curl -i` contra la URL del front: `POST /api/progreso/importar` sin cookie da 401.
  - Con la cookie de una cuenta `prueba-`: importar `XX-999` da 200 con `ignorados: ["XX-999"]`.
  - `GET /api/progreso/importar` da 405 con `Allow: DELETE, POST, PUT`.
  - `d1_studio` (solo lectura) muestra las filas importadas de esa cuenta.
- [x] 5.4 Commit y push del grupo.

## 6. Subir el avance del invitado (5.4: HU20, front)

- [x] 6.1 Agregar `vaciar()` a `infraestructura/progreso-local.js`, `importar(filas)` a `infraestructura/progreso-remoto.js` y un adaptador de sessionStorage para la marca `malla-sistemas:subida-pospuesta` (design D6). Verificar con pruebas, usando un almacén y un `fetch` falsos:
  - `vaciar` borra la clave del invitado.
  - `importar` envía `POST /api/progreso/importar` con `{ progreso }`.
  - La marca se lee y se guarda, y sigue en memoria si el almacén falla.
- [x] 6.2 Crear `aplicacion/subir-avance.js`. Verificar con pruebas:
  - `contarPendientesDeSubir` da 5 con 5 cursos coherentes y descuenta los incoherentes.
  - Si la cuenta tiene IS-181 aprobado y el local tiene IS-181 desaprobado y MA-181 aprobado, se envía solo MA-181 y lo local queda vacío.
  - IS-281 sin IS-182 en ninguno de los dos no se envía.
  - Si `importar` falla, lo local no se vacía y el error sube.
- [x] 6.3 En `index.html`, agregar el diálogo de `stitch/malla_subir_avance` (`<dialog>`, `#btn-sync-later` y `#btn-sync-now`). Crear `ui/subir-avance.js` y conectarlo en `main.js`: preguntar después de cargar con sesión, recargar el avance tras subir, avisar el error con el aviso de guardado, y hacer que "Ahora no" o Esc guarden la marca. Verificar en Chrome sin interfaz:
  - Con 5 cursos de invitado y sesión simulada aparece "¿Subir tus 5 cursos marcados a tu cuenta?".
  - "Subir" envía solo las filas nuevas, vacía lo local y muestra el avance de la cuenta.
  - "Ahora no" no vuelve a preguntar al recargar en la misma pestaña.
  - Sin cursos de invitado no se pregunta.
  - Si la importación responde 500, se ve el aviso y lo local se conserva.
  - Sin errores de consola.
- [x] 6.4 Verificar que `npm test` pasa. Actualizar el árbol de `docs/01-ARQUITECTURA.md` con `aplicacion/importar-avance.js`, `aplicacion/subir-avance.js`, `ui/respaldo.js`, `ui/subir-avance.js`, el adaptador de sessionStorage y `importar-progreso.js` del back. Commit y push del grupo.

## 7. Despliegue y demo (5.7)

- [x] 7.1 Desplegar el front (procedimiento F) tras `npm test`, siempre después del back. Verificar:
  - Los hashes de todos los archivos públicos son iguales a los locales.
  - `/planificador` da 200.
  - `/api/cursos` da 200.
  - `POST /api/progreso/importar` sin cookie da 401 a través del front.
- [x] 7.2 Verificación del usuario en la URL pública (demo del sprint):
  - Una carga de 23 créditos sin "invicto" muestra "Excede el máximo de 22", y al marcar invicto la misma carga es válida.
  - Dos electivos muestran el mensaje del electivo, e IS-482 en la carga muestra "No exonerable".
  - "tesis" deja IS-482 e IS-581, y "Electivos" deja 6 cursos.
  - Exportar e importar deja el mismo avance.
  - Con avance de invitado, al iniciar sesión aparece la pregunta de subirlo y "Subir" lo pasa a la cuenta.
  - Anotar la confirmación.
- [x] 7.3 Cerrar la documentación:
  - `docs/PROGRESO.md`: HU10, HU11, HU12, HU20, HU08 y HU04 hechas con su evidencia, y entrada de cierre del Sprint 5.
  - `docs/05-HISTORIAS.md`: casillas de las seis historias marcadas.
  - Commit y push.

## Workflow follow-up

- Archivar el cambio (`/openspec-archive-change`) cuando el usuario confirme la demo, sincronizando las specs `planificador-carga`, `busqueda-malla`, `respaldo-avance`, `progreso-api`, `registro-avance`, `elegibilidad-cursos` y `avance-grado`.
