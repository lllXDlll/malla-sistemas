# Progreso

El agente actualiza este archivo al terminar cada tarea o historia. El usuario lo revisa al final de cada sprint.

Estados: `pendiente` · `en curso` · `bloqueada` (indica el pendiente P## o la causa) · `hecha`.

## Sprint actual: 5 (Sprints 1 y 2 terminados el 2026-12-06; Sprints 3 y 4 terminados el 2026-12-07)

## Historias

| ID | Historia | Sprint | Estado | Fecha | Evidencia |
| --- | --- | --- | --- | --- | --- |
| HU15 | Cargar el plan en D1 local y remoto | 1 | hecha | 2026-12-06 | Procedimiento M dos veces: 62/33/3, 2.ª ejecución 0 escrituras; FK rechaza XX-999 |
| HU13 | Consultar el catálogo por API | 1 | hecha | 2026-12-06 | curl: /api/cursos 62 cursos ordenados, booleanos; IS-281 desbloquea IS-282, IS-286, IS-381; /api/requisitos 3 filas; una consulta SQL (prueba con repositorio falso y D1 falso) |
| HU14 | Recibir errores claros de la API | 1 | hecha | 2026-12-06 | curl: XX-999 404 no_encontrado; POST /api/cursos 405 Allow: GET; /api/inexistente 404 JSON; 500 genérico con prueba automática |
| HU01 | Ver la malla por semestre | 1 | hecha | 2026-12-06 | Chrome sin interfaz: 10 columnas, 62 tarjetas, electivos punteados, móvil con 10 bloques plegables, error con Reintentar; créditos por semestre con un solo electivo; el usuario confirmó la pantalla |
| HU02 | Ver el detalle de un curso | 1 | hecha | 2026-12-06 | Chrome sin interfaz: IS-281 (3 cr, HT 2, HP 0, HL 2, IS-182, desbloquea IS-282, IS-286, IS-381), IS-487 Mínimo 85, Esc y Cerrar devuelven el foco; el usuario confirmó la pantalla |
| HU16 | Verificar el plan por MCP | 1 | hecha | 2026-12-06 | d1_studio: tabla por tipo igual a docs/03 sección 7; IS-582←IS-581 igual en D1, API y panel de la página |
| HU05 | Registrar cursos aprobados y desaprobados | 2 | hecha | 2026-12-06 | D01-D03, D08, D28, D29, D31-D33, D35 automáticas; Chrome sin interfaz en la URL pública: contador 8 con MA-181 y LE-181, FI-181 "Volver a llevar", IS-282 bloqueado con selector deshabilitado, botón del semestre IV deshabilitado, avance conservado al recargar; confirmado por el usuario |
| HU09 | Ver cursos habilitados y el motivo de cada bloqueo | 2 | hecha | 2026-12-06 | D04-D07, D09, D10 automáticas; página: con IS-181 e IS-182, IS-281 e IS-283 habilitados e IS-282 "Falta IS-281"; IS-380 "Faltan N créditos (mínimo 63)"; confirmado por el usuario |
| HU03 | Resaltar la cadena de prerrequisitos | 2 | hecha | 2026-12-06 | D11, D12, D24, D25 y calcularRuta automáticas; página: 33 líneas alineadas (también tras marcar y al cambiar el ancho), IS-581 resalta MA-181, ES-282, IS-481, IS-482 e IS-582, Esc lo quita y devuelve el foco; sin líneas en móvil; confirmado por el usuario |
| HU06 | Aviso al desmarcar un curso con dependientes | 2 | hecha | 2026-12-06 | D13, D26, D27, D30 automáticas; página: aviso "Se desmarcará IS-282…" a pendiente y a desaprobado, Cancelar y Esc no cambian nada, cascada IS-182, IS-380 desmarcado al bajar de 63 créditos; confirmado por el usuario |
| HU17 | Crear una cuenta | 3 | hecha | 2026-12-07 | Pruebas de registro (409 con mayúsculas, Turnstile rechazado sin tocar D1); el usuario creó una cuenta en la URL pública con Turnstile real; D1: 1 usuario, hash y sal en base64 |
| HU18 | Iniciar y cerrar sesión | 3 | hecha | 2026-12-07 | curl: login 200 con cookie HttpOnly, Secure, SameSite=Lax, 7 días; logout 204 y la cookie deja de servir (401); 5 fallos → 429 "Cuenta bloqueada por 15 minutos"; mismo mensaje para correo inexistente; confirmado por el usuario |
| HU19 | Guardar mi avance individual en la nube | 3 | hecha | 2026-12-07 | IS-281 aprobado en un navegador y visto en otro con la misma cuenta; GET /api/progreso con la cookie igual a D1 (IS-182, IS-281); sin cookie 401; un guardado fallido revierte la tarjeta (Chrome sin interfaz); confirmado por el usuario |
| HU21 | Ver en verde lo que se libera al aprobar | 4 | hecha | 2026-12-07 | D14, D15 automáticas; Chrome sin interfaz: al aprobar IS-182 solo IS-281 queda en verde intenso con "Se habilita"; tras Limpiar y al recargar IS-182 sigue verde ("Aprobado") con su línea a IS-281; líneas de aprobados #16A34A 3 px; confirmado por el usuario |
| HU22 | Ver en rojo lo que se bloquea al desaprobar | 4 | hecha | 2026-12-07 | D16 automática; Chrome sin interfaz: desaprobar pinta rojo, líneas discontinuas y aviso "Se bloquea…"; simular IS-482 "se bloquean 2 cursos (6 créditos)" sin PUT/DELETE y termina al cerrar; el rojo se mantiene al recargar; confirmado por el usuario |
| HU07 | Ver el avance hacia el grado | 4 | hecha | 2026-12-07 | D03, D22, D23 automáticas; Chrome sin interfaz (14 chequeos): 3 barras desde GET /api/requisitos, casilla de inglés completa idioma y se conserva al recargar (localStorage); confirmado por el usuario |
| HU10 | Armar la carga del semestre con límite de créditos | 5 | hecha | 2026-12-07 | D17-D20 automáticas (catálogo real); Chrome sin interfaz (24 chequeos): carga de 23 créditos "Excede el máximo de 22" y válida con invicto (máximo 26), solo se agregan habilitados, el planificador no hace PUT ni DELETE; confirmado por el usuario |
| HU11 | Controlar los electivos | 5 | hecha | 2026-12-07 | D09, D10, D34 automáticas; dos electivos muestran "Solo puedes llevar un electivo por semestre"; con 3 electivos aprobados el resto muestra "Opcional" en la malla y en el planificador; confirmado por el usuario |
| HU12 | Avisar sobre cursos no exonerables | 5 | hecha | 2026-12-07 | D21 automática; IS-482 en la carga muestra "No exonerable"; confirmado por el usuario |
| HU20 | Pasar mi avance de invitado a mi cuenta | 5 | hecha | 2026-12-07 | Back: POST /api/progreso/importar con 2 consultas a D1 (json_each + ON CONFLICT DO NOTHING); curl: 401 sin cookie, 405 Allow: DELETE, POST, PUT, XX-999 en ignorados, IS-182 de la cuenta no cambia; Chrome sin interfaz (16 chequeos): pregunta con 5 cursos, "Subir" envía solo lo nuevo y vacía lo local, "Ahora no" y Esc no vuelven a preguntar en la pestaña, error 500 conserva lo local; confirmado por el usuario |
| HU08 | Exportar e importar el avance | 5 | hecha | 2026-12-07 | Chrome sin interfaz (14 chequeos): avance-malla.json con el contenido exacto, importar lo exportado deja el mismo avance, XX-999 ignorado e informado, IS-281 sin IS-182 queda pendiente, archivo no válido sin cambios, con sesión solo las diferencias (DELETE/PUT); confirmado por el usuario |
| HU04 | Buscar y filtrar cursos | 5 | hecha | 2026-12-07 | Pruebas de búsqueda con el catálogo real; Chrome sin interfaz (14 chequeos): "tesis" deja IS-482 e IS-581, "Electivos" deja 6, ignora mayúsculas y tildes, sin resultados con botón para quitar, líneas solo entre tarjetas visibles; confirmado por el usuario |

## Datos del entorno

| Dato | Valor |
| --- | --- |
| Sufijo del equipo | e07 |
| Cuenta de Cloudflare (sin correo completo) | Única cuenta de la sesión MCP (ID 82ea…49bd) |
| UUID de D1 `malla-sistemas-e07` | d80ed767-1be9-4511-9f2c-ff34dd424cfe |
| URL pública del front | https://malla-front-e07.jorsh-salvatierra-27.workers.dev |
| Versión de Node | v24.18.0 |
| `compatibility_date` usada | 2026-12-06 (back y front) |
| Iteraciones PBKDF2 y tiempo medido | 100 000. Node v24.18.0: 37,1 a 40,0 ms por derivación (promedio 38,7 ms de 5). Desplegado: sin error 1102; CPU máxima de 17,8 a 43 ms en registro y login (p50 del back 1,7 ms). El usuario decidió mantener 100 000 (P07) |
| Clave de sitio de Turnstile (pública) | 0x4AAAAAAGjlKO0-nd4wWO_V (widget `malla-sistemas-e07`, modo managed, dominio malla-front-e07.jorsh-salvatierra-27.workers.dev) |

## Bitácora

Una entrada por tarea, la más reciente arriba. Nunca pegues tokens, contraseñas, hashes ni correos completos.

Formato de cada entrada:

- **Fecha · tarea · historia:** por ejemplo, 2026-12-08 · Tarea 1.4 · HU15
- **Archivos:** lista de archivos creados o modificados
- **Comando:** lo que se ejecutó
- **Resultado:** resumen de la salida real (por ejemplo, cursos = 68, prerrequisitos = 9, segunda ejecución sin errores)
- **¿Coincide con lo esperado?:** sí o no
- **Notas:** decisiones tomadas, pendientes aplicados (P##) o problemas encontrados

### 2026-12-07 · Panel de detalle colapsable (tareas 1.1 a 4.1) · HU02, HU03

- **Archivos:** front/public/index.html (botón "Colapsar panel" y pestaña #panel-pestana), front/public/js/ui/detalle.js (estado colapsado), front/test/detalle.test.js (nueva), docs/PROGRESO.md
- **Comando:** npm test (back 112/112, front 256/256; las 5 pruebas nuevas fallaban antes del cambio); Chrome sin interfaz con el arnés local (15 comprobaciones, capturas en claro, oscuro y móvil); MCP `execute` procedimiento F (2 archivos); comparación sha256 de los 44 archivos públicos con los locales
- **Resultado:** al colapsar, el panel queda fuera de la pantalla (x=1585 con 1585 px visibles), sin fondo oscuro, con la pestaña "IS-581" con el foco y la cadena resaltada; el panel colapsado es inert (no recibe foco). Con el panel colapsado, la tarjeta IS-281 recibe el clic, su cadena se resalta y la pestaña pasa a "IS-281" sin expandir. Expandir muestra el detalle de IS-281 con el foco en "Colapsar panel". Esc con el panel colapsado cierra todo y deja el foco en IS-281; la siguiente selección abre expandido. Transición de 200 ms al expandir y 150 ms al colapsar; con reducir movimiento, ninguna. Móvil (390 px): colapsar y expandir funcionan. Producción: 44/44 archivos iguales.
- **¿Coincide con lo esperado?:** sí; falta la prueba del usuario (4.3)
- **Notas:** decisión del usuario: con el panel colapsado, un clic en otra tarjeta no lo expande. La pestaña tapa unos 38 px del borde derecho de la malla.

### 2026-12-07 · Líneas de la cadena del curso seleccionado (tareas 1.1 a 3.1) · HU03, HU22

- **Archivos:** front/public/js/ui/lineas-svg.js (estiloArista), front/test/lineas-svg.test.js, docs/PROGRESO.md
- **Comando:** npm test (back 112/112, front 251/251; las 2 pruebas nuevas fallaban antes del cambio); Chrome sin interfaz con los semestres 1 a 4 aprobados en local (8 comprobaciones, capturas en claro y oscuro); MCP `execute` procedimiento F (1 archivo); comparación sha256 de los 44 archivos públicos con los locales
- **Resultado:** antes, al seleccionar IS-581 seguían en verde las 18 líneas de los aprobados (3 de su cadena), y al seleccionar el electivo IS-882, sin prerrequisitos, también. Después: IS-581 → 3 líneas de cadena, 2 verdes de aprobados de su cadena y 28 atenuadas; IS-882 → las 33 atenuadas; al cerrar el detalle vuelven las 18 verdes. Rojo real (IS-381 desaprobado): igual sin selección y dentro de su cadena, atenuado al seleccionar un curso ajeno (BI-181). Simulación de IS-481: sus 3 líneas rojas, todas de su cadena. Producción: 44/44 archivos iguales.
- **¿Coincide con lo esperado?:** sí; falta la prueba del usuario (3.3)
- **Notas:** la selección decide primero: fuera de la cadena toda línea se atenúa, como las tarjetas; dentro conserva su color de consecuencias.

### 2026-12-07 · Barra superior estable (tareas 7.1 y 7.2)

- **Archivos:** docs/PROGRESO.md
- **Comando:** npm test (back 112/112, front 248/248); MCP `execute` procedimiento F en 4 lotes (14 archivos cambiados, hash verificado antes de subir); comparación sha256 de los 44 archivos públicos con los locales (`curl -L`); Chrome controlado por DevTools que anota cada cuadro en que cambia la geometría de la barra (título, nav, sesión, selector de tema) y los layout-shift: sin interfaz como invitado y con nombre recordado y sesión vencida (1400 px), y en una ventana visible donde el usuario inició sesión con la cuenta de prueba (Malla, Planificador, Mi avance, Malla, cerrar sesión)
- **Resultado:** 44/44 archivos iguales; /js/infraestructura/tema-inicial.js → 404. Antes (producción): el nav pasaba de x=653 a 534 y a 470 mientras cargaban sesión y tema, la barra crecía de 67 a 117 px de alto al aparecer la sesión y el contenido saltaba 15 px al aparecer la barra de desplazamiento. Después, invitado: nav en x=453 y barra de 67 px desde el primer cuadro en Malla, Planificador, Mi avance y de vuelta en Malla; layout-shift máximo 0,0003. Con sesión real: nav en x=719, bloque de sesión 251 px y barra de 117 px (ventana de 1009 px) iguales desde el primer cuadro en las cuatro páginas; solo cambia la visibilidad del bloque de sesión, que ya ocupaba su lugar. Cerrar sesión: la clave malla-sistemas:sesion queda en null y la barra pasa a "Iniciar sesión" sin moverse el nav. Sesión vencida con nombre recordado: la barra cambia una sola vez al responder GET /api/me (comportamiento previsto).
- **¿Coincide con lo esperado?:** sí; falta la prueba del usuario (7.3)
- **Notas:** el navegador guarda solo el nombre visible (nunca el correo ni el token). El inicio de sesión de la medición lo escribió el usuario en la ventana; el script solo leyó geometría.

### 2026-12-07 · Cierre del Sprint 5 (tareas 7.1 a 7.3) · HU10, HU11, HU12, HU20, HU08, HU04

- **Archivos:** docs/PROGRESO.md, docs/05-HISTORIAS.md
- **Comando:** npm test (back 112/112, front 198/198); Chrome sin interfaz (planificador 24, búsqueda 14, respaldo 14, subir avance 16, regresión del Sprint 4 25); despliegue del back (35 módulos con hash verificado, subdominio desactivado) y del front (21 archivos nuevos en 4 lotes con hash verificado); comparación sha256 de los 39 archivos públicos con los locales; curl a /planificador, /api/cursos y POST /api/progreso/importar
- **Resultado:** las seis historias desplegadas en la URL pública y confirmadas por el usuario en la demo. Commits 28c1832, c24ef45, 26a9d38, 1a870b5, 56f560d y 8698c38. Prueba en producción con la cuenta de prueba: importar BI-181 nuevo e IS-182 desaprobado agregó solo BI-181 (IS-182 siguió aprobado, visto en D1 con d1_studio); después se quitó BI-181 y la cuenta quedó como estaba.
- **¿Coincide con lo esperado?:** sí
- **Notas:** el planificador solo lee el avance (aplica R14 en memoria, sin guardar). La importación del back no revisa prerrequisitos: el front envía solo filas coherentes (R14). Límite de 100 filas por importación anotado en docs/04-API.md. La marca "Ahora no" vive en sessionStorage.

### 2026-12-07 · Cierre del Sprint 4 (tareas 5.2 y 5.3) · HU21, HU22, HU07

- **Archivos:** docs/PROGRESO.md, docs/05-HISTORIAS.md
- **Comando:** npm test (back 101/101, front 133/133); Chrome sin interfaz (malla 25/25, avance 14/14); comparación sha256 de los 27 archivos públicos con los locales
- **Resultado:** HU21, HU22 y HU07 desplegadas en la URL pública y confirmadas por el usuario en la demo. Commits 1f13f83 (verde solo para lo que se habilita y verde fijo de los aprobados) y 4bb0132 (líneas verdes más llamativas).
- **¿Coincide con lo esperado?:** sí, con el ajuste pedido en la demo
- **Notas:** cambio tras la primera demo: `caminoAbierto` ya no se pinta (solo el siguiente curso inmediato se habilita) y los cursos aprobados quedan siempre en verde con todas sus líneas hasta cambiar su estado. P09 sigue abierto con su defecto aplicado. La casilla de inglés se guarda en localStorage también con cuenta.

### 2026-12-07 · Cierre del Sprint 3 (tarea 7.4) · HU17, HU18, HU19

- **Archivos:** docs/PROGRESO.md, docs/07-PENDIENTES.md
- **Comando:** revisión de la Definición de terminado; npm test (back 101/101, front 85/85)
- **Resultado:** HU17, HU18 y HU19 desplegadas y confirmadas por el usuario. env.DB y TURNSTILE_SECRET solo se leen en infrastructure/; progreso usa catalogo y cuentas solo por sus index.js; el subdominio del back sigue desactivado; las migraciones solo agregan; sin secretos, tokens ni correos completos en el repositorio.
- **¿Coincide con lo esperado?:** sí
- **Notas:** P07 resuelto: el usuario decidió mantener 100 000 iteraciones con la medición a la vista. P10 y P12 siguen abiertos con su defecto aplicado. Queda el riesgo de que con más tráfico aparezca el error 1102.

### 2026-12-07 · Tareas 7.2 y 7.3 del Sprint 3 · HU17, HU18, HU19

- **Archivos:** docs/PROGRESO.md
- **Comando:** demo del usuario en el navegador (cuenta de prueba); `curl -i` contra la URL del front (login, /api/progreso, /api/me, logout, 5 intentos fallidos); MCP `cloudflare` `execute` (GraphQL workersInvocationsAdaptive de malla-api-e07, solo lectura); `d1_studio` en solo lectura
- **Resultado:**
  - El usuario creó la cuenta, cerró sesión, volvió a entrar, aprobó IS-281 en un navegador y lo vio en otro con la misma cuenta, y vio la cookie HttpOnly en las herramientas de desarrollo.
  - Login: 200 con `Set-Cookie: sesion=…; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`. GET /api/progreso con la cookie: 200 con IS-182 e IS-281 aprobados. Logout: 204 con Max-Age=0; después, /api/progreso con la misma cookie da 401.
  - 5 contraseñas incorrectas: 5 × 401 "Correo o contraseña incorrectos"; el 6.º intento, con la contraseña correcta, da 429 "Cuenta bloqueada por 15 minutos".
  - P07, medición desplegada: ningún error 1102 (51 peticiones en 30 min, 0 errores). Login: 0,84 a 0,87 s de ida y vuelta. Tiempo de CPU del back según las analíticas: p50 1,7 ms; los minutos con registro o login llegan a un máximo de 17,8 a 42,9 ms por petición, por encima de los 10 ms del plan gratuito.
  - D1: usuarios 1; progreso de la cuenta: IS-182 e IS-281 aprobados (igual que en pantalla y en la API); intentos_fallidos 0 con bloqueado_hasta puesto; 3 sesiones vigentes; hash de 44 caracteres en base64.
- **¿Coincide con lo esperado?:** sí en lo funcional. En P07, el tiempo de CPU de las peticiones con PBKDF2 supera los 10 ms aunque Cloudflare no las cortó (ver P07).
- **Notas:** el correo de prueba no empieza con `prueba-` sino con `prueba@`. La cuenta quedó bloqueada 15 minutos por la prueba de bloqueo.

### 2026-12-07 · Tarea 7.1 del Sprint 3 · HU17, HU18, HU19

- **Archivos:** docs/PROGRESO.md
- **Comando:** back: la versión de la 5.3 (mismo código, sin cambios desde entonces). MCP `cloudflare` `execute` (procedimiento F: assets-upload-session con 20 archivos, workers/assets/upload, PUT workers/scripts/malla-front-e07, POST subdomain enabled:true); `curl` contra la URL del front
- **Resultado:** SHA-256 de los 11 archivos cambiados y de src/index.js igual al local; Cloudflare pidió solo esos 11 (los otros 9 ya estaban). curl -I /acceso.html → 307 a /acceso, y /acceso → 200 con data-sitekey 0x4AAAAAAGjlKO0-nd4wWO_V. / sirve el mismo index.html que el local (hash igual); js/main.js y js/ui/sesion.js iguales. /api/cursos → 200. /api/progreso sin cookie → 401.
- **¿Coincide con lo esperado?:** sí, con una diferencia: /acceso.html responde 307 a /acceso (redirección por defecto de los assets de Workers, igual que /index.html → /) en lugar de 200 directo. Los enlaces a acceso.html funcionan.
- **Notas:** falta la demo en el navegador (7.2).

### 2026-12-07 · Tarea 5.3 del Sprint 3 · HU17, HU18, HU19

- **Archivos:** docs/PROGRESO.md
- **Comando:** npm test (back 101/101, front 85/85); MCP `cloudflare` `execute` (procedimiento B: PUT workers/scripts/malla-api-e07 con 34 módulos y keep_bindings ["secret_text"], POST subdomain enabled:false); `curl -i` contra la URL del front
- **Resultado:** SHA-256 de los 34 módulos igual al local. Bindings: DB (UUID de D1) y TURNSTILE_SECRET; subdominio enabled:false, previews_enabled:false; compatibility_date 2026-12-06. GET /api/progreso sin cookie → 401 no_autenticado. GET /api/me sin cookie → 401. POST /api/login con un correo prueba- inexistente → 401 "Correo o contraseña incorrectos" en 0,74 s de ida y vuelta, sin error 1102 (incluye la derivación PBKDF2 simulada). POST /api/progreso/IS-281 → 405 Allow: DELETE, PUT. /api/cursos → 62 cursos.
- **¿Coincide con lo esperado?:** sí
- **Notas:** falta la medición con una cuenta real (registro y login) en la tarea 7.2.

### 2026-12-07 · Tarea 4.1 del Sprint 3 · HU17

- **Archivos:** front/public/acceso.html (clave de sitio real en lugar de la de prueba), docs/PROGRESO.md
- **Comando:** MCP `cloudflare` `execute` (procedimiento T en una llamada: lista de widgets, POST challenges/widgets, PUT workers/scripts/malla-api-e07/secrets, GET secrets)
- **Resultado:** 0 widgets antes; widget `malla-sistemas-e07` creado en modo managed para malla-front-e07.jorsh-salvatierra-27.workers.dev; clave de sitio 0x4AAAAAAGjlKO0-nd4wWO_V. Lista de secretos del back: TURNSTILE_SECRET (secret_text), solo el nombre.
- **¿Coincide con lo esperado?:** sí
- **Notas:** el secreto no salió de la llamada. Guardar el secreto genera una versión del back con el código anterior; el despliegue de la 5.3 la reemplaza.

### 2026-12-07 · Tarea 1.2 del Sprint 3 · HU17, HU19

- **Archivos:** docs/PROGRESO.md
- **Comando:** MCP `cloudflare` `execute` (procedimiento M: d1_migrations, 0002_cuentas.sql, 0003_progreso.sql, seed) y segunda pasada; `d1_studio` en solo lectura (tablas, d1_migrations, conteos de docs/03 sección 7)
- **Resultado:** SHA-256 de 0002, 0003 y del seed igual al local. 1.ª ejecución: 0002 y 0003 aplicadas; el seed escribió 0 filas. 2.ª pasada: sin migraciones pendientes. Existen `usuarios`, `sesiones` y `progreso`; d1_migrations con 3 filas (0001, 0002, 0003). Catálogo sin cambios: cursos 62, prerrequisitos 33, requisitos_grado 3; por tipo especialidad/0 26-96, especialidad/1 6-18, especifico/0 20-71, general/0 10-35.
- **¿Coincide con lo esperado?:** sí
- **Notas:** solo se agregaron tablas e índice (`IF NOT EXISTS`); ningún DROP, DELETE ni UPDATE.

### 2026-12-06 · Tareas 3.3, 3.5 y 3.6 del Sprint 3 (sin desplegar) · HU17, HU18, HU19

- **Archivos:**
  - Back: src/modules/cuentas/**, src/modules/progreso/**, src/shared/http/cookies.js y cuerpo.js, src/index.js; pruebas en test/cuentas/, test/progreso/, test/shared/.
  - Front: public/acceso.html, js/acceso-main.js, js/ui/acceso.js, js/ui/sesion.js, js/infraestructura/cuentas-api.js, progreso-remoto.js, turnstile-widget.js; cambios en api-cliente.js, aplicacion/marcar-estado.js (revierte si guardar falla), main.js, index.html.
  - Docs: docs/01 (árbol).
- **Comando:** npm test (back 101/101, front 85/85). Chrome sin interfaz contra un servidor local con la API simulada (cuentas y progreso en memoria, fallos y sesión vencida a pedido).
- **Resultado:**
  - Pestañas con clic y flechas.
  - Login fallido muestra "Correo o contraseña incorrectos" y borra la contraseña.
  - Registro con la clave de prueba de Turnstile entra a la malla con el nombre y "Cerrar sesión".
  - Marcar MA-181 envía PUT.
  - Un PUT que falla deja IS-181 en pendiente y muestra "No se pudo guardar el cambio. Intenta de nuevo.".
  - Una cascada con el 2.º DELETE fallido deshace el 1.º (PUT IS-281 y PUT IS-182).
  - Una sesión vencida muestra "Tu sesión terminó. Inicia sesión otra vez." con enlace a acceso.html.
  - Al volver a entrar, el avance sigue en la cuenta.
  - acceso.html con sesión lleva a la malla.
  - Cerrar sesión vuelve a invitado.
  - Móvil revisado con capturas. Sin errores de consola.
- **¿Coincide con lo esperado?:** sí
- **Notas:**
  - acceso.html lleva por ahora la clave de sitio pública de prueba de Turnstile (1x00000000000000000000AA). El procedimiento T la reemplaza antes de desplegar.
  - Pendiente por MCP (pidió volver a iniciar sesión): migraciones (procedimiento M), Turnstile (T) y despliegues (B y F).

### 2026-12-06 · Tareas 1.1, 2.1 y 2.2 del Sprint 3 · HU17, HU19

- **Archivos:** back/migrations/0002_cuentas.sql, back/migrations/0003_progreso.sql, back/src/modules/cuentas/infrastructure/hasher-pbkdf2.js, back/test/cuentas/hasher-pbkdf2.test.js
- **Comando:** script de medición en Node (`crypto.subtle.deriveBits` PBKDF2-SHA256, 100 000 iteraciones, 256 bits, 5 corridas con tiempo antes y después)
- **Resultado:** 37,2 / 39,6 / 40,0 / 37,1 / 39,5 ms; promedio 38,7 ms. Pruebas del hasher 6/6.
- **¿Coincide con lo esperado?:** sí (es la referencia que pide P07)
- **Notas:** en Node, una derivación supera los 10 ms de CPU del plan gratuito. Se mantienen las 100 000 iteraciones (defecto de P07) hasta medir en el Worker desplegado: si aparece el error 1102, se bajan y se avisa al usuario. Las migraciones aún no se aplicaron: el MCP de Cloudflare pidió volver a iniciar sesión.

### 2026-12-06 · Cierre del Sprint 2 · HU05, HU09, HU03, HU06

- **Archivos:** front/public/js/dominio/ (elegibilidad, caminos, coherencia), aplicacion/marcar-estado.js, infraestructura/progreso-local.js, ui/malla.js, ui/lineas-svg.js, ui/detalle.js, main.js, index.html; front/test/dominio/, test/aplicacion/, test/infraestructura/, test/lineas-svg.test.js, test/malla.test.js; docs/01 (clave de localStorage), docs/02 (normalizarEstados y D35)
- **Comando:** npm test (back 41/41, front 68/68; las pruebas del dominio se escribieron primero y fallaron); MCP `execute` procedimiento F (10 assets nuevos con hash y tamaño comprobados antes de subir; el back no se tocó); Chrome sin interfaz contra la URL pública en escritorio y móvil
- **Resultado:** demo del sprint: con IS-181 e IS-182 aprobados, IS-281 e IS-283 habilitados e IS-282 "Falta IS-281"; al seleccionar IS-581 se resaltan IS-482 e IS-582 (y MA-181, ES-282, IS-481). Aviso y cascada de HU06 correctos, sin errores de consola. El usuario probó la página y confirmó que todo está correcto.
- **¿Coincide con lo esperado?:** sí
- **Notas:** el selector de estado es el segmentado de Stitch (Pend., Apr., Des.) con aria-label completo. El avance del invitado vive en localStorage (clave malla-sistemas:progreso-invitado) y se limpia al cargar con normalizarEstados. Siguiente: Sprint 3.

### 2026-12-06 · Cierre del Sprint 1 · HU01, HU02

- **Archivos:** front/public/js/ui/malla.js, front/test/malla.test.js, docs/07-PENDIENTES.md, front/AGENTS.md
- **Comando:** npm test (back 41/41, front 14/14); MCP `execute` procedimiento F (solo se subió malla.js; el resto ya estaba); Chrome sin interfaz
- **Resultado:** a pedido del usuario, los créditos de cada semestre cuentan un solo electivo: 22, 20, 21, 22, 22, 19, 21, 22, 21, 21. El usuario revisó la página y confirmó que se ve bien. Demo: /api/cursos devuelve 62 cursos, la malla muestra 10 columnas y el conteo por tipo del MCP coincide con la tabla esperada.
- **¿Coincide con lo esperado?:** sí
- **Notas:** Sprint 1 terminado. Siguiente: Sprint 2.

### 2026-12-06 · Tarea 1.9 · HU16

- **Archivos:** docs/PROGRESO.md
- **Comando:** MCP `cloudflare` `d1_studio` (conteo por tipo y electivo, prerrequisitos de IS-582, conteo por semestre); `curl` a /api/cursos y /api/cursos/IS-582; detalle de IS-582 en Chrome sin interfaz
- **Resultado:** D1 y API: especialidad/0 26-96, especialidad/1 6-18, especifico/0 20-71, general/0 10-35. Por semestre (cursos-créditos): 6-22, 6-20, 6-21, 6-22, 6-22, 5-19, 6-21, 7-25, 7-24, 7-24, igual en D1, API y encabezados de la pantalla. IS-582 requiere IS-581 en D1, en la API y en el panel de la página.
- **¿Coincide con lo esperado?:** sí
- **Notas:** Definición de terminado revisada: npm test pasa (41 + 13), env.DB solo en back/src/modules/catalogo/infrastructure, ningún módulo importa carpetas internas de otro, front/src/index.js solo reenvía, el subdominio del back figura desactivado, migración y seed probados dos veces, sin secretos ni correos en el repositorio. Pendiente: confirmación del usuario de la pantalla en escritorio y móvil (HU01, HU02).

### 2026-12-06 · Tarea 1.8 · HU01, HU02

- **Archivos:** front/public/index.html (adaptado de stitch/malla_curricular, malla_detalle_abierto y malla_estados_de_la_p_gina), front/public/js/tailwind-config.js, main.js, infraestructura/api-cliente.js, infraestructura/catalogo-api.js, ui/malla.js, ui/detalle.js; pruebas front/test/api-cliente, catalogo-api y malla
- **Comando:** npm test (back 41/41, front 13/13); grep de códigos de curso en front/public (ninguno); MCP `execute` procedimiento F (7 assets, hashes iguales al local); Chrome sin interfaz controlado por DevTools (script en el scratchpad, sin dependencias)
- **Resultado:** 10 columnas con 6, 6, 6, 6, 6, 5, 6, 7, 7, 7 cursos (62); créditos por semestre 22, 20, 21, 22, 22, 19, 21, 25, 24, 24 (calculados desde la API, incluyen electivos); los 6 electivos con borde punteado y el resto sólido; franja de color y texto del tipo en cada tarjeta. Detalle IS-281: Específico, 3 créditos, HT 2 · HP 0 · HL 2, prerrequisito IS-182, desbloquea IS-282, IS-286, IS-381. IS-487: Mínimo 85 créditos aprobados. Esc y Cerrar ocultan el panel y devuelven el foco a la tarjeta; Enter sobre una tarjeta abre el detalle. Móvil (390 px): la grilla se oculta, 10 bloques plegables, el primero abierto, sin desbordamiento horizontal. Con /api/cursos fallando: estado de error con "No se pudo conectar con el servidor." y foco en Reintentar; al reintentar carga los 62 cursos. Sin errores en la consola.
- **¿Coincide con lo esperado?:** sí; falta la revisión del usuario en su navegador (escritorio y móvil)
- **Notas:** fuera de este sprint quedan el selector de estado, las líneas, los filtros y los enlaces a Planificador, Mi avance e Iniciar sesión (sus páginas aún no existen).

### 2026-12-06 · Tarea 1.7 · HU13, HU14

- **Archivos:** front/public/index.html (provisional)
- **Comando:** MCP `cloudflare` `execute`: procedimiento B (PUT workers/scripts/malla-api-e07 con 13 módulos, POST subdomain enabled:false) y procedimiento F (assets-upload-session, workers/assets/upload, PUT workers/scripts/malla-front-e07, POST subdomain enabled:true); `curl -i` contra la URL del front
- **Resultado:** SHA-256 de los 13 módulos subidos igual al local. Back: subdominio enabled:false, previews_enabled:false, binding DB al UUID de D1, sin secretos. Front: manifiesto con hash SHA-256 truncado a 32 hex aceptado, bindings API y ASSETS, subdominio activo. curl -I / → 200 text/html. /api/cursos → 200, 62 cursos, orden semestre+código, 33 prerrequisitos en total, IS-281 [IS-182], LE-181 [], IS-882 electivo true y mínimo 126, IS-582 noExonerable true y mínimo 63. /api/cursos/IS-281 → 200 desbloquea IS-282, IS-286, IS-381. /api/cursos/XX-999 → 404 no_encontrado. /api/requisitos → 200 con 3 filas. POST /api/cursos → 405 Allow: GET. /api/inexistente → 404 JSON. La URL workers.dev del back responde el 404 de texto de Cloudflare (no llega al Worker).
- **¿Coincide con lo esperado?:** sí
- **Notas:** se confirma que el hash de 32 hex del manifiesto funciona (riesgo anotado en el diseño).

### 2026-12-06 · Tarea 1.4 · HU15

- **Archivos:** back/migrations/0001_catalogo.sql y back/seed/plan_2018.sql (reescritos desde docs/03); back/migrations/0002_cuentas.sql y 0003_progreso.sql retirados hasta el Sprint 3; docs/05-HISTORIAS.md (verificación de HU15: 62)
- **Comando:** MCP `cloudflare` `execute` (procedimiento M: d1_migrations, 0001, seed) dos veces; `d1_studio` con las consultas de docs/03 sección 7; inserción de prueba (XX-999, IS-181) en prerrequisitos
- **Resultado:** SHA-256 de lo subido igual al de los archivos locales. 1.ª ejecución: 0001 aplicada, 98 filas insertadas. Conteos: cursos 62, prerrequisitos 33, requisitos_grado 3; por tipo especialidad/0 26-96, especialidad/1 6-18, especifico/0 20-71, general/0 10-35; IS-582←IS-581, IS-482←IS-481; no electivos 202 créditos. 2.ª ejecución: sin migraciones pendientes, 0 escrituras, d1_migrations con 1 fila. La inserción con XX-999 falla con error 7500 FOREIGN KEY y prerrequisitos sigue en 33.
- **¿Coincide con lo esperado?:** sí
- **Notas:** el seed se genera desde docs/03 con un script que comprueba los conteos antes de escribir.

### 2026-12-06 · Tareas 1.1 y 1.2 · HU16, HU15

- **Archivos:** docs/PROGRESO.md
- **Comando:** MCP `cloudflare`: `whoami`, `execute` (GET /accounts, GET /accounts/{id}/d1/database), `execute` (POST /accounts/{id}/d1/database con nombre malla-sistemas-e07)
- **Resultado:** 1 cuenta, 0 bases D1 antes; base creada el 2026-12-06T22:23Z con UUID d80ed767-1be9-4511-9f2c-ff34dd424cfe
- **¿Coincide con lo esperado?:** sí (pendiente: el usuario compara el UUID con el panel)
- **Notas:** repositorio público https://github.com/lllXDlll/malla-sistemas creado antes del sprint.
