# 05. Historias de usuario

22 historias, 68 puntos. Cada una indica sprint, dependencias, criterios de aceptación y cómo se prueba. Los códigos `D##` son casos de `docs/02-DOMINIO-MALLA.md`.

Una historia no está terminada hasta que todos sus criterios se verificaron y anotaron en `docs/PROGRESO.md`.

| ID | Historia | Sprint | Prioridad | Puntos | Depende de |
| --- | --- | --- | --- | --- | --- |
| HU15 | Cargar el plan en D1 local y remoto | 1 | Debe | 3 | ninguna |
| HU13 | Consultar el catálogo por API | 1 | Debe | 3 | HU15 |
| HU14 | Recibir errores claros de la API | 1 | Debe | 2 | HU13 |
| HU01 | Ver la malla por semestre | 1 | Debe | 3 | HU13 |
| HU02 | Ver el detalle de un curso | 1 | Debe | 2 | HU01 |
| HU16 | Verificar el plan por MCP | 1 | Debe | 2 | HU15 |
| HU05 | Registrar cursos aprobados y desaprobados | 2 | Debe | 3 | HU01 |
| HU09 | Ver cursos habilitados y el motivo de cada bloqueo | 2 | Debe | 5 | HU05 |
| HU03 | Resaltar la cadena de prerrequisitos | 2 | Debería | 3 | HU01 |
| HU06 | Aviso al desmarcar un curso con dependientes | 2 | Debería | 2 | HU05 |
| HU17 | Crear una cuenta | 3 | Debe | 5 | HU15 |
| HU18 | Iniciar y cerrar sesión | 3 | Debe | 3 | HU17 |
| HU19 | Guardar mi avance individual en la nube | 3 | Debe | 5 | HU05, HU18 |
| HU21 | Ver en verde lo que se libera al aprobar | 4 | Debe | 5 | HU03, HU09 |
| HU22 | Ver en rojo lo que se bloquea al desaprobar | 4 | Debe | 5 | HU03, HU09 |
| HU07 | Ver el avance hacia el grado | 4 | Podría (opcional) | 3 | HU05 |
| HU10 | Armar la carga del semestre con límite de créditos | 5 | Debería | 5 | HU09 |
| HU11 | Controlar los electivos | 5 | Debería | 2 | HU09 |
| HU12 | Avisar sobre cursos no exonerables | 5 | Podría | 1 | HU10 |
| HU20 | Pasar mi avance de invitado a mi cuenta | 5 | Podría | 2 | HU19 |
| HU08 | Exportar e importar el avance | 5 | Podría | 2 | HU05 |
| HU04 | Buscar y filtrar cursos | 5 | Podría | 2 | HU01 |

---

## Sprint 1

### HU15. Cargar el plan en D1 local y remoto

Como administrador, quiero migraciones y un seed reproducibles, para cargar el mismo plan en local y en remoto.

- [ ] El procedimiento M por MCP crea las tablas y carga 62 cursos, 33 prerrequisitos y 3 requisitos de grado.
- [ ] Ejecutar el procedimiento M dos veces no duplica filas ni falla.
- [ ] Insertar un prerrequisito con un curso inexistente falla por clave foránea (la base rechaza la fila, así que no queda nada que limpiar).

**Archivos:** `back/migrations/0001_catalogo.sql`, `back/seed/plan_2018.sql`, escritos a partir de `docs/03-DATOS.md` secciones 2, 4, 5 y 6.
**Verificación:** `d1_studio` con un conteo sobre `cursos` devuelve 62.

### HU13. Consultar el catálogo por API

Como frontend, necesito todo el plan en una llamada, para pintar la malla sin datos incrustados.

- [ ] `GET /api/cursos` responde 200 con 62 cursos en el formato de `docs/04-API.md`, ordenados por semestre y código.
- [ ] IS-281 incluye `"prerrequisitos": ["IS-182"]`; LE-181 incluye `"prerrequisitos": []`.
- [ ] `electivo` y `noExonerable` son booleanos, no 0/1.
- [ ] `GET /api/cursos/IS-281` responde 200 con `"desbloquea": ["IS-282", "IS-286", "IS-381"]`.
- [ ] `GET /api/requisitos` responde las 3 categorías.
- [ ] `GET /api/cursos` hace una sola consulta SQL.

**Archivos:** `back/src/modules/catalogo/**`, `back/src/index.js`, `back/src/shared/**`.
**Pruebas:** casos de uso con repositorio falso; `curl -i` contra la URL pública del front.

### HU14. Recibir errores claros de la API

Como desarrollador, quiero errores predecibles, para depurar rápido.

- [ ] `GET /api/cursos/XX-999` responde 404 con `error.codigo = "no_encontrado"`.
- [ ] `POST /api/cursos` responde 405 con `Allow: GET`.
- [ ] `GET /api/inexistente` responde 404 JSON.
- [ ] Un fallo de D1 responde 500 con el mensaje genérico y deja el detalle en `console.error`.

**Archivos:** `back/src/shared/errores-dominio.js`, `back/src/shared/http/mapear-error.js`, `router.js`.

### HU01. Ver la malla por semestre

Como postulante, quiero ver los cursos por serie y semestre, para entender cómo avanza la carrera.

- [ ] Al abrir `/`, la página llama a `GET /api/cursos` y muestra 10 columnas (series 100 a 500, semestres I y II).
- [ ] Cada tarjeta muestra código, nombre y créditos, con el color de su tipo; los electivos tienen borde punteado.
- [ ] En móvil, cada semestre es un bloque plegable.
- [ ] Mientras carga se ve un estado de carga; si la API falla se ve un error con botón "Reintentar".
- [ ] El HTML no contiene datos de cursos.

**Archivos:** `front/public/index.html` (Stitch), `front/public/js/main.js`, `ui/malla.js`, `infraestructura/catalogo-api.js`, `infraestructura/api-cliente.js`.

### HU02. Ver el detalle de un curso

Como estudiante, quiero abrir un curso y ver sus datos completos, para saber qué exige y qué me abre.

- [ ] Al hacer clic en IS-281 se abre un panel con: 3 créditos, HT 2, HP 0, HL 2, prerrequisito IS-182, desbloquea IS-282, IS-286 e IS-381.
- [ ] El clic va sobre la tarjeta; el selector de estado de la tarjeta (Sprint 2) no abre el panel.
- [ ] Al abrir IS-487 se ve "Mínimo 85 créditos aprobados".
- [ ] El panel se cierra con Esc o con el botón Cerrar, y el foco vuelve a la tarjeta.

**Archivos:** `ui/detalle.js`.

### HU16. Verificar el plan por MCP

Como administrador, quiero consultar D1 con el MCP de Cloudflare, para comprobar que la base remota coincide con la API pública.

- [ ] La consulta por tipo de `docs/03-DATOS.md` sección 7 devuelve exactamente la tabla esperada.
- [ ] Los prerrequisitos de IS-582 leídos por MCP son IS-581, igual que en el detalle de IS-582 en la página.
- [ ] Se anota en `docs/PROGRESO.md` el nombre de la herramienta MCP usada y el resultado, sin tokens.

---

## Sprint 2

### HU05. Registrar cursos aprobados y desaprobados

Como estudiante, quiero marcar cada curso como pendiente, aprobado o desaprobado, para que el sistema calcule mi situación real.

- [ ] Cada tarjeta tiene un selector de 3 estados.
- [ ] Con MA-181 y LE-181 aprobados, el contador muestra 8 créditos (D01).
- [ ] Al marcar FI-181 como desaprobado, el contador sigue en 8 y FI-181 muestra "Volver a llevar" (D02, D08).
- [ ] Un curso bloqueado tiene el selector deshabilitado y muestra el motivo: IS-282 sin IS-281 aprobado (D28); IS-380 con 61 créditos (D29).
- [ ] Un botón por semestre marca como aprobados todos sus cursos sin aprobar. Está deshabilitado si alguno de esos cursos está bloqueado (D31, D32, D33).
- [ ] El invitado empieza con la malla limpia. En modo invitado, el estado sobrevive a una recarga (localStorage; ver P14 en `docs/07-PENDIENTES.md`).

**Archivos:** `dominio/coherencia.js`, `aplicacion/marcar-estado.js`, `infraestructura/progreso-local.js`, `ui/malla.js`.

### HU09. Ver cursos habilitados y el motivo de cada bloqueo

Como estudiante, quiero ver qué cursos puedo llevar y por qué los demás están bloqueados, para matricularme sin errores.

- [ ] Se cumplen D04, D05, D06 y D07.
- [ ] Cada curso bloqueado muestra sus motivos en texto: "Falta IS-281" o "Faltan 1 créditos (mínimo 63)".
- [ ] Un curso puede mostrar los dos tipos de motivo a la vez.

**Archivos:** `dominio/elegibilidad.js`, `ui/malla.js`.

### HU03. Resaltar la cadena de prerrequisitos

Como estudiante, quiero ver qué cursos vienen antes y después de uno, para no atrasarme por un curso llave.

- [ ] Las tarjetas están unidas por líneas SVG calculadas desde `prerrequisitos` (no dibujadas a mano).
- [ ] Al hacer clic en IS-581 (se selecciona y se abre su detalle) se resaltan IS-482, IS-481, ES-282 y MA-181 (antes) e IS-582 (después), y el resto se atenúa (D11, D12, D24, D25).
- [ ] Al cerrar el detalle (Esc o Cerrar) se quita la selección y todo vuelve a la normalidad.
- [ ] Las líneas se recalculan al cambiar el tamaño de la ventana.

**Archivos:** `dominio/caminos.js`, `ui/lineas-svg.js`.

### HU06. Aviso al desmarcar un curso con dependientes

Como estudiante, quiero que al sacar un curso de aprobado se desmarquen los cursos que dejan de cumplir sus requisitos, para que mi avance siempre sea coherente.

- [ ] Aplica al pasar un curso aprobado a pendiente y también a desaprobado.
- [ ] Con IS-182, IS-281 e IS-282 aprobados, al pasar IS-281 a pendiente aparece "Se desmarcará IS-282 porque deja de cumplir sus requisitos", con las opciones "Continuar" y "Cancelar" (D13). Lo mismo al pasarlo a desaprobado (D26).
- [ ] Cubre los mínimos de créditos: si los créditos aprobados bajan del mínimo de un curso marcado, ese curso pasa a pendiente (D27).
- [ ] La cascada es completa: quitar IS-182 desmarca IS-281 e IS-282 (D30).
- [ ] "Cancelar" deja todo como estaba. Si no se desmarca ningún curso, el cambio se aplica sin aviso.

**Archivos:** `dominio/coherencia.js`, `aplicacion/marcar-estado.js`.

---

## Sprint 3

### HU17. Crear una cuenta

Como estudiante, quiero registrarme con nombre, correo y contraseña, para tener mi propio seguimiento.

- [ ] Se cumplen todas las validaciones de `POST /api/registro` en `docs/04-API.md`.
- [ ] La contraseña se guarda como hash PBKDF2 con sal; en D1 no aparece en texto plano (verificar por MCP leyendo una fila de `usuarios`, sin mostrar el hash ni el correo completos).
- [ ] El formulario usa Cloudflare Turnstile. El widget se crea por MCP (procedimiento T) y su clave secreta queda solo en el back.
- [ ] Al crear la cuenta, la sesión queda iniciada y se entra a la malla.

**Archivos:** `back/migrations/0002_cuentas.sql`, `back/src/modules/cuentas/**`, `front/public/acceso.html`, `ui/acceso.js`.

### HU18. Iniciar y cerrar sesión

Como estudiante, quiero entrar y salir de mi cuenta, para que nadie más vea o cambie mi avance.

- [ ] Login correcto: cookie `sesion` con `HttpOnly`, `Secure`, `SameSite=Lax`, 7 días.
- [ ] Login incorrecto: 401 con `"Correo o contraseña incorrectos"`.
- [ ] 5 intentos fallidos: 429 durante 15 minutos.
- [ ] Logout borra la sesión en D1 y la cookie; al recargar, el front queda en modo invitado.
- [ ] La barra superior muestra el nombre del usuario y "Cerrar sesión".

**Archivos:** `back/src/modules/cuentas/**`, `front/public/js/main.js`.

### HU19. Guardar mi avance individual en la nube

Como estudiante, quiero que cada cambio se guarde en mi cuenta, para verlo igual en el celular y en la laptop.

- [ ] Con sesión, cada cambio de estado llama a `PUT` o `DELETE /api/progreso/:codigo`.
- [ ] Marco IS-281 como aprobado en un navegador y aparece aprobado en otro navegador con la misma cuenta.
- [ ] `GET /api/progreso` sin cookie responde 401.
- [ ] Dos cuentas distintas no ven el progreso de la otra.
- [ ] Si un guardado falla, la tarjeta vuelve a su estado anterior y se muestra un error.

**Archivos:** `back/migrations/0003_progreso.sql`, `back/src/modules/progreso/**`, `infraestructura/progreso-remoto.js`, `main.js`.

---

## Sprint 4

### HU21. Ver en verde lo que se libera al aprobar

Como estudiante, quiero ver qué cursos se abren cuando apruebo uno, para entender el valor de cada curso.

- [x] Se cumplen D14 y D15.
- [x] `seHabilitan`: tarjeta verde intensa, candado abierto, texto "Se habilita". Solo se pinta el siguiente curso inmediato.
- [x] `caminoAbierto` no se pinta (cambio tras la demo del Sprint 4: para llevar un curso más adelante de la cadena hay que aprobar primero el siguiente).
- [x] `porCreditos`: además, texto "Alcanzaste N créditos".
- [x] `aristas`: líneas verdes continuas hacia lo que se habilita.
- [x] El verde de "Se habilita" dura hasta hacer clic en otro curso, en "Limpiar" o cambiar otro estado.
- [x] Los cursos aprobados quedan siempre en verde (tarjeta con ícono y texto "Aprobado", y todas las líneas que salen de ellos) hasta que cambia su estado.

**Archivos:** `dominio/caminos.js`, `ui/lineas-svg.js`, `ui/malla.js`.

### HU22. Ver en rojo lo que se bloquea al desaprobar

Como estudiante, quiero ver qué cursos se cierran cuando desapruebo uno, para medir la consecuencia antes de matricularme.

- [x] Se cumple D16.
- [x] Al marcar IS-482 como desaprobado, IS-581 e IS-582 quedan en rojo con candado cerrado, texto "Bloqueado por IS-482", y aparece el aviso "Se bloquean 2 cursos (6 créditos)".
- [x] `aristas`: líneas rojas discontinuas.
- [x] El rojo se mantiene mientras IS-482 siga desaprobado, también al recargar, y desaparece al marcarlo como aprobado.
- [x] El botón "Simular" del detalle muestra el mismo efecto sin guardar el cambio.

**Archivos:** `dominio/caminos.js`, `aplicacion/simular-desaprobado.js`, `ui/detalle.js`, `ui/lineas-svg.js`.

### HU07. Ver el avance hacia el grado

Como estudiante, quiero ver cuánto me falta por categoría, para planificar mi egreso.

Opcional: el foco de la demo es la malla. Se hace solo si queda tiempo en el Sprint 4.

- [x] Se cumplen D03, D22 y D23.
- [x] 3 barras con valores de `GET /api/requisitos`: obligatorias (56 cursos, 202 créditos), electivas (3 cursos, 9 créditos) e idioma (6 créditos).
- [x] Idioma se marca a mano con la casilla "Idioma inglés acreditado" (el inglés cuenta para el grado, pero la página no lo verifica; ver P04), guardada junto al progreso (invitado: localStorage; con cuenta: ver `docs/07-PENDIENTES.md`).

**Archivos:** `dominio/avance-grado.js`, `front/public/avance.html`, `ui/avance.js`.

---

## Sprint 5

### HU10. Armar la carga del semestre con límite de créditos

Como estudiante, quiero elegir cursos habilitados y ver el total, para respetar los límites de matrícula.

- [x] Se cumplen D17, D18, D19 y D20.
- [x] Solo se pueden agregar cursos habilitados.
- [x] La carga es una simulación: no se guarda en D1.

**Archivos:** `dominio/carga.js`, `aplicacion/armar-carga.js`, `front/public/planificador.html`, `ui/planificador.js`.

### HU11. Controlar los electivos

Como estudiante, quiero saber cuándo puedo llevar electivos y cuántos me faltan, para cumplir los 9 créditos.

- [x] Se cumplen D09, D10 y D34.
- [x] El planificador no deja armar una carga con más de un electivo: muestra "Solo puedes llevar un electivo por semestre".
- [x] Con 3 electivos aprobados, el resto muestra "Opcional".

### HU12. Avisar sobre cursos no exonerables

- [x] Se cumple D21. Al agregar IS-589, IS-480, IS-482, IS-581 o IS-582 a la carga aparece la etiqueta "No exonerable".

### HU20. Pasar mi avance de invitado a mi cuenta

- [x] Al iniciar sesión con avance en localStorage aparece: "¿Subir tus N cursos marcados a tu cuenta?".
- [x] Al aceptar, el front junta el avance de la cuenta con el local (en los cursos repetidos manda la cuenta), aplica la regla R14 y envía a `POST /api/progreso/importar` solo las filas nuevas que quedan coherentes. Los cursos que la cuenta ya tenía no cambian.
- [x] La importación usa como máximo 2 consultas a D1 (ver `docs/04-API.md`).
- [x] Después de importar, se borra el avance local.

### HU08. Exportar e importar el avance

- [x] "Exportar" descarga `avance-malla.json` con `{ "progreso": [{ "codigo", "estado" }] }`.
- [x] "Importar" lee ese archivo y restaura el mismo estado; códigos inexistentes se ignoran y se informan.

### HU04. Buscar y filtrar cursos

- [x] Escribir "tesis" deja visibles solo IS-482 e IS-581 (IS-582 se llama "Trabajo de investigación").
- [x] El filtro "Electivos" deja visibles los 6 electivos.
- [x] La búsqueda ignora mayúsculas y tildes.
