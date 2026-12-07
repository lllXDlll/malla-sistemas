# 07. Pendientes y decisiones abiertas

Cada pendiente tiene un comportamiento por defecto. Úsalo mientras el usuario no responda. **NUNCA** resuelvas un pendiente por tu cuenta: si una tarea lo necesita, aplica el defecto y avisa.

Cuando el usuario resuelva uno, marca la casilla, anota la respuesta y actualiza el documento afectado.

## Datos de la malla

- [x] **P01. Conteo de obligatorios.**
  - Resuelto (2026-12-06) con la malla oficial actualizada: 56 cursos obligatorios y 202 créditos; con 9 de electivas y 6 de inglés suman los 217 del bachillerato. Los créditos de cada semestre coinciden con su encabezado.

- [x] **P02. Prerrequisitos sin confirmar.**
  - Resuelto (2026-12-06): la malla oficial actualizada trae las 33 flechas (`docs/03-DATOS.md` sección 6), incluida IS-482 ← IS-481, que el usuario confirmó.

- [x] **P03. Varios prerrequisitos.**
  - Resuelto (2026-12-06): la malla oficial dice que se exigen todos (regla R3).

- [x] **P04. Créditos de inglés.**
  - Resuelto (2026-12-07): el inglés cuenta para el avance hacia el grado, pero queda fuera de lo que controla esta página. El usuario lo marca a mano con la casilla "Idioma inglés acreditado" (barra de idioma, R12). No suma a los créditos aprobados ni a los mínimos de 63, 85, 126, 147, 150 y 160 (R1).

- [x] **P05. Tipo de los cursos no exonerables.**
  - Resuelto (2026-12-06): IS-482, IS-581 e IS-582 son `especifico`; IS-480 e IS-589 son `especialidad`. Así cuadra el resumen por áreas del PDF.

- [x] **P16. Un electivo por semestre.**
  - Resuelto (2026-12-07): se controla en el planificador. La regla R11 da el error `mas_de_un_electivo` si la carga tiene más de un electivo (prueba D34). La malla y el botón de aprobar un semestre no cambian: registran estados, no matrículas.

- [ ] **P06. Significado de "no exonerable".**
  - Defecto: solo se muestra la etiqueta "No exonerable", sin explicación adicional.

## Técnicos

- [x] **P07. CPU de PBKDF2.** El plan gratuito de Workers da 10 ms de CPU por petición y Workers no acepta más de 100 000 iteraciones de PBKDF2.
  - Defecto: 100 000 iteraciones. Mide en el Sprint 3 (tarea 3.2): primero en Node, como referencia, registrando el tiempo antes y después de `deriveBits`; luego desplegado, registrando una cuenta de prueba. Si aparece el error 1102 (CPU excedida), baja las iteraciones y avisa al usuario de la compensación de seguridad.
  - Resuelto (2026-12-07): se mantienen 100 000 iteraciones por decisión del usuario. Medición: en Node, 38,7 ms por derivación; desplegado, ningún error 1102 en el registro, los logins y la prueba de bloqueo, con un tiempo de CPU máximo de 17,8 a 43 ms por petición, por encima de los 10 ms nominales. Riesgo aceptado: con más tráfico podría aparecer el 1102; si pasa, se bajan las iteraciones con aviso (las cuentas existentes necesitarían guardar sus iteraciones).

- [x] **P08. Varios `-c` en `wrangler dev`.**
  - Resuelto (2026-12-06): no se usa Wrangler; todo se despliega por MCP.

- [ ] **P09. Casilla de idioma con cuenta.** No hay tabla para guardar "Idioma inglés acreditado".
  - Defecto: se guarda en localStorage también con cuenta. Si el usuario quiere sincronizarla, se crea una migración `0004` con una columna `ingles_acreditado` en `usuarios`.
  - Sprint 4 (2026-12-06): defecto aplicado; la casilla se guarda en localStorage (`malla-sistemas:ingles-acreditado`), una sola por navegador, haya o no sesión. Sigue abierto.

- [x] **P15. Despliegue y Definición de terminado.** La Definición de terminado pide que cada historia esté desplegada, pero el despliegue se hacía al final de cada sprint.
  - Resuelto (2026-12-06): como no hay entorno local, cada historia que toca la API o una pantalla se despliega por MCP para probarla, así que la Definición de terminado se cumple historia por historia. La tarea de despliegue de fin de sprint queda como verificación final.

## De producto

- [ ] **P10. Correos permitidos.** ¿Solo correos institucionales?
  - Defecto: cualquier correo válido.
  - Sprint 3 (2026-12-07): defecto aplicado; el registro acepta cualquier correo válido. Sigue abierto.

- [ ] **P11. Recuperar contraseña.** Requiere enviar correos.
  - Defecto: fuera del alcance. No implementar.

- [ ] **P12. Escritura en D1.** El Laboratorio 7 solo usaba lectura; este sistema escribe cuentas y progreso.
  - Defecto: se implementa. El usuario lo confirma con su docente.
  - Sprint 3 (2026-12-07): defecto aplicado; D1 guarda usuarios, sesiones y progreso. Sigue abierto hasta que el docente lo confirme.

- [ ] **P13. Nombre de la universidad y de la escuela** para la cabecera.
  - Defecto: "Escuela Profesional de Ingeniería de Sistemas".

- [x] **P14. Persistencia del invitado.** El invitado empieza con la malla limpia (ningún curso marcado). ¿Su avance se conserva al recargar la página?
  - Resuelto (2026-12-06): sí, en el localStorage de ese navegador (HU05).

## Decisiones tomadas (2026-12-05)

| Tema | Decisión | Dónde se aplica |
| --- | --- | --- |
| Alcance | Demo centrada en la cadena de cursos de la malla. El avance hacia el grado es opcional. | `AGENTS.md`, HU07 |
| Clic en una tarjeta | Selecciona el curso, resalta su cadena y abre el detalle. El estado se cambia con un selector aparte. | `front/AGENTS.md`, HU02, HU03 |
| Marcar cursos | Un curso bloqueado (prerrequisitos o mínimo de créditos) no se puede marcar. El botón de semestre se deshabilita si alguno de sus cursos no se puede llevar. | R13, R15, HU05 |
| Coherencia | Si un curso marcado deja de cumplir sus requisitos, pasa a pendiente, en cascada y también por créditos. | R14, HU06 |
| Rojo al desaprobar | Dura mientras el curso siga desaprobado. | HU22, `front/AGENTS.md` |
| Importar avance | Máximo 2 consultas a D1. | `docs/04-API.md`, HU20 |
| JavaScript del navegador | Los archivos de entrada y las claves de localStorage los define el agente al implementar. | `docs/01-ARQUITECTURA.md` |
| HTML de Stitch | Tailwind se mantiene por CDN, como lo exportó Stitch (decidido el 2026-12-07). Su configuración, hoy repetida en cada página, pasa a un archivo compartido. | `front/AGENTS.md`, tarea 1.8 |
| Herramientas (2026-12-06) | Todo lo que toca Cloudflare se hace por el MCP `cloudflare`, sin Wrangler ni entorno local. | `AGENTS.md`, `docs/01-ARQUITECTURA.md` sección 6 |
| Carpeta de Stitch (2026-12-06) | El usuario entrega la exportación en `stitch/`; no se modifica. | `front/AGENTS.md`, tarea 1.8 |
| SQL anteriores (2026-12-06) | Se reescriben desde `docs/03-DATOS.md`. | `docs/03-DATOS.md`, tarea 1.4 |
| Datos de la malla (2026-12-06) | Fuente: malla oficial del Plan 2018 Reajustado, actualizada al 10 de agosto de 2026. 62 cursos, 33 prerrequisitos y sin cursos extracurriculares. | `docs/03-DATOS.md`, `docs/MALLA_REQUISITOS_Y_CONEXIONES.md` |
| Inglés (2026-12-07) | Cuenta para el avance hacia el grado, pero lo marca el usuario con una casilla; no suma a los mínimos de créditos. | R1, R12, HU07 |
| Electivos (2026-12-07) | Uno solo por semestre, controlado en el planificador. | R11, D34, HU11 |
| Créditos por semestre en la malla (2026-12-06) | El encabezado de cada semestre suma los cursos no electivos y un solo electivo (el de más créditos), porque solo se lleva uno por semestre: 22, 20, 21, 22, 22, 19, 21, 22, 21, 21. | `front/public/js/ui/malla.js`, HU01 |
