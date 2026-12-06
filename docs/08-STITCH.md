# 08. Prompts para Google Stitch

Este documento sirve para generar en Google Stitch las pantallas del front. Cada bloque de código es un prompt listo para pegar. Los textos de la interfaz son exactamente los que usan las historias de `docs/05-HISTORIAS.md`, así el agente puede enganchar el JavaScript sin cambiar el diseño.

## Cómo usarlo

1. En Stitch, crea un proyecto en modo **web** (escritorio).
2. Pega primero el **prompt 0 (estilo)** junto con el **prompt 1 (malla)**. La malla es la pantalla principal y fija el estilo de las demás.
3. Genera las otras pantallas en el mismo proyecto, una por prompt, para que compartan el estilo.
4. Cuando una pantalla esté lista, pide sus variantes con los prompts "Variantes" de esa sección.
5. Exporta el código (HTML y CSS) de todas las pantallas y copia la carpeta exportada en `malla-sistemas/stitch/` sin cambiar nada.

| Prompt | Pantalla | Página del front | Sprint | ¿Obligatoria? |
| --- | --- | --- | --- | --- |
| 0 | Estilo general | todas | 1 | sí |
| 1 | Malla curricular | `index.html` | 1 y 2 | sí |
| 2 | Acceso (login y registro) | `acceso.html` | 3 | sí |
| 3 | Planificador de matrícula | `planificador.html` | 5 | sí |
| 4 | Mi avance | `avance.html` | 4 | no (HU07 es opcional) |

Consejos:
- Si Stitch cambia algún texto, corrígelo con un prompt corto: "Cambia el texto X por Y". Los textos entre comillas deben quedar idénticos.
- Los datos de ejemplo (cursos, nombres) solo sirven para ver el diseño. El agente los reemplaza por datos de la API.
- No pidas animaciones ni librerías de JavaScript: el agente escribe la lógica.

---

## Prompt 0. Estilo general

```text
Diseña el sistema visual de una aplicación web universitaria llamada "Malla Curricular Interactiva" para la "Escuela Profesional de Ingeniería de Sistemas". Toda la interfaz está en español.

Estilo: limpio, académico y moderno. Fondo claro, tarjetas blancas con bordes suaves y esquinas redondeadas pequeñas, tipografía sans serif muy legible (por ejemplo Inter), buen contraste (WCAG AA). Usa HTML semántico y Tailwind CSS, sin frameworks de JavaScript.

Colores por TIPO de curso (solo como franja izquierda de 4 px y etiqueta pequeña en la tarjeta):
- General: azul
- Específico: ámbar
- Especialidad: morado
- Extracurricular: gris pizarra

Colores de ESTADO (reservados, no los uses para nada más):
- Verde intenso: "Se habilita"
- Verde claro: "Camino abierto"
- Rojo: "Bloqueado por <código>"
- Borde rojo: "Volver a llevar" (curso desaprobado)
- Gris atenuado: curso que todavía no se puede marcar

Regla de accesibilidad: ningún estado se comunica solo con color. Cada estado lleva un ícono (candado abierto o candado cerrado) y un texto visible. Todo control de formulario tiene su <label>.

Barra superior común a todas las pantallas: a la izquierda el título "Malla Curricular" y debajo, pequeño, "Escuela Profesional de Ingeniería de Sistemas · Plan 2018". En el centro la navegación: "Malla", "Planificador", "Mi avance". A la derecha un contador "Créditos aprobados: 0" y el botón "Iniciar sesión" (cuando hay sesión, en su lugar se ve el nombre del usuario y el botón "Cerrar sesión").

Diseño responsive: escritorio primero, pero debe funcionar en celular.
```

---

## Prompt 1. Malla curricular (`index.html`)

```text
Pantalla principal "Malla" con la barra superior del estilo general. En esta maqueta el contador de la barra muestra "Créditos aprobados: 12".

Debajo de la barra, una franja de herramientas con:
- Campo de búsqueda con etiqueta "Buscar curso" y placeholder "Código o nombre".
- Filtros tipo chip: "Todos", "Electivos", "General", "Específico", "Especialidad", "Extracurricular".
- Botón secundario "Limpiar".
- Leyenda compacta que explica: colores por tipo, borde punteado = electivo, y los estados "Se habilita", "Camino abierto", "Bloqueado por…", "Volver a llevar", cada uno con su ícono.

Cuerpo: una cuadrícula de 10 columnas, una por semestre, agrupadas de dos en dos bajo encabezados de serie: "Serie 100" (semestres I y II), "Serie 200" (III y IV), "Serie 300" (V y VI), "Serie 400" (VII y VIII), "Serie 500" (IX y X). Cada columna tiene arriba el título "Semestre I", "Semestre II", etc., la suma de créditos del semestre y un botón pequeño "Aprobar semestre". La cuadrícula puede desplazarse en horizontal. Detrás de las tarjetas debe quedar una capa libre (un <svg> vacío que ocupe toda la cuadrícula) donde luego se dibujan líneas entre cursos.

Tarjeta de curso (compacta, unos 180 px de ancho):
- Arriba: código en negrita (ej. "IS-281") y créditos a la derecha ("3 cr").
- Nombre del curso en 2 líneas como máximo.
- Franja izquierda con el color del tipo y una etiqueta pequeña del tipo.
- Abajo: un control segmentado de 3 opciones con etiqueta accesible "Estado": "Pendiente", "Aprobado", "Desaprobado".
- Línea de estado con ícono y texto cuando corresponda.
Los cursos electivos tienen borde punteado. Algunos cursos llevan una etiqueta pequeña "No exonerable".

Muestra estos datos de ejemplo:
Semestre I: LE-181 Comunicación oral y escrita (3 cr, general, Aprobado), MD-181 Metodología del trabajo universitario (3, general), BI-181 Ciencias naturales y medio ambiente (5, general), MA-181 Matemática básica (5, general, Aprobado), FI-181 Filosofía (3, general, Desaprobado, con borde rojo y el texto "Volver a llevar"), IS-181 Fundamentos de sistemas de información (3, específico), EC-181 Ajedrez (2, extracurricular).
Semestre II: IS-182 Algoritmos y solución de problemas (4, específico, Aprobado), LE-182 Comprensión y producción de textos (4, general).
Semestre III: IS-281 Estructura de datos fundamentales y algoritmos (3, específico) en verde intenso con candado abierto y el texto "Se habilita"; IS-283 Teoría general de sistemas (3, específico).
Semestre IV: IS-282 Programación orientada a objetos (4, específico) en verde claro con el texto "Camino abierto".
Semestre VI: IS-380 Sistemas operativos (4, especialidad) en gris atenuado, con el control de estado deshabilitado, candado cerrado y el texto "Faltan 51 créditos (mínimo 63)".
Semestre VIII: IS-482 Seminario de tesis I (4, especialidad, "No exonerable") e IS-882 Desarrollo web (3, especialidad, electivo, borde punteado).
Semestre IX: IS-581 Seminario de tesis II (3, "No exonerable") en rojo con candado cerrado y el texto "Bloqueado por IS-482".
Semestre X: IS-582 Seminario de tesis III (3, "No exonerable") también en rojo con "Bloqueado por IS-482".
Las demás columnas pueden tener 2 o 3 tarjetas de relleno.

En celular, la cuadrícula se convierte en una lista de bloques plegables, uno por semestre, con el título del semestre y sus créditos en el encabezado del bloque.
```

### Variantes de la malla

Pídelas una por una sobre la pantalla de la malla:

```text
Variante "detalle abierto": al hacer clic en la tarjeta IS-281, la tarjeta queda seleccionada (borde destacado), IS-182 (antes) e IS-282 (después) quedan resaltados y el resto de tarjetas se atenúa. A la derecha se abre un panel lateral de detalle con: título "IS-281 · Estructura de datos fundamentales y algoritmos", tipo "Específico", "3 créditos", "HT 2 · HP 0 · HL 3", sección "Prerrequisitos" con el chip "IS-182", sección "Desbloquea" con el chip "IS-282", una línea "Mínimo de créditos: no tiene", un botón secundario "Simular desaprobado" y un botón "Cerrar". El panel debe poder cerrarse también con la tecla Esc.
```

```text
Variante "aviso al desmarcar": un diálogo modal centrado con el título "Cambiar estado de IS-281", el texto "Se desmarcará IS-282 porque deja de cumplir sus requisitos" y dos botones: "Cancelar" (secundario) y "Continuar" (principal).
```

```text
Variante "consecuencia al desaprobar": encima de la cuadrícula, un aviso destacado en rojo con candado cerrado: "Se bloquean 2 cursos (6 créditos)", con un botón para cerrarlo. Las tarjetas IS-581 e IS-582 en rojo con "Bloqueado por IS-482".
```

```text
Variante "estados de la página": tres versiones de la zona de la cuadrícula: (1) carga, con tarjetas esqueleto grises y el texto "Cargando la malla…"; (2) error, con un mensaje "No pudimos cargar la malla." y un botón "Reintentar"; (3) búsqueda sin resultados, con el texto "Ningún curso coincide con la búsqueda".
```

```text
Variante "subir avance": diálogo modal con el texto "¿Subir tus 5 cursos marcados a tu cuenta?" y los botones "Ahora no" y "Subir".
```

---

## Prompt 2. Acceso (`acceso.html`)

```text
Pantalla "Acceso" con la misma barra superior. En el centro, una tarjeta de unos 420 px de ancho con dos pestañas: "Iniciar sesión" y "Crear cuenta".

Pestaña "Iniciar sesión": campos "Correo" y "Contraseña" con sus etiquetas, botón principal "Iniciar sesión" y debajo un enlace "Continuar como invitado".

Pestaña "Crear cuenta": campos "Nombre" (máximo 100 caracteres), "Correo" y "Contraseña" con la ayuda "Mínimo 8 caracteres". Debajo, un recuadro reservado de 300 × 65 px para la verificación de Cloudflare Turnstile, con el texto gris "Verificación de seguridad". Botón principal "Crear cuenta".

Una zona de mensajes encima del botón, legible por lector de pantalla, que en esta maqueta muestre el error "Correo o contraseña incorrectos". Prepara también el estilo para estos otros mensajes: "Cuenta bloqueada por 15 minutos", "Ya hay una cuenta con este correo" y "No pudimos verificar que no eres un robot".

Al pie de la tarjeta, un texto pequeño: "Tu avance se guarda en tu cuenta y lo ves igual en cualquier dispositivo."
```

---

## Prompt 3. Planificador de matrícula (`planificador.html`)

```text
Pantalla "Planificador" con la misma barra superior. Título "Arma tu carga del semestre" y un aviso informativo: "Simulación: esta carga no se guarda."

Dos columnas en escritorio (una debajo de otra en celular):

Columna izquierda, "Cursos que puedes llevar": lista de tarjetas compactas con código, nombre, créditos, etiqueta de tipo y un botón "Agregar". Ejemplos: IS-281 Estructura de datos fundamentales y algoritmos (3 cr), IS-283 Teoría general de sistemas (3 cr), MA-281 Cálculo I (4 cr), FS-281 Física I (4 cr), MA-283 Álgebra lineal (3 cr), AD-285 Seminario y gestión empresarial (4 cr), EC-281 Deportes menores (2 cr, extracurricular).

Columna derecha, "Tu carga": lista de cursos agregados, cada uno con un botón "Quitar"; IS-482 Seminario de tesis I lleva la etiqueta "No exonerable". Debajo:
- Casilla con etiqueta "Fui invicto el semestre anterior".
- Resumen grande: "Total: 23 créditos" y "Máximo: 22".
- Un mensaje de error en rojo con ícono: "Excede el máximo de 22".
- Estilo preparado para un aviso en ámbar: "Por debajo del mínimo de 12 créditos".
- Estilo preparado para un error por curso: "IS-282 no está habilitado".
- Un estado vacío para cuando no hay cursos: "Agrega cursos desde la lista de la izquierda".
```

---

## Prompt 4. Mi avance (`avance.html`, opcional)

```text
Pantalla "Mi avance" con la misma barra superior. Título "Avance hacia el grado".

Cuatro tarjetas con barra de progreso, cada una con nombre, cantidad, créditos y una marca de completo:
- "Obligatorias": 12 de 55 cursos · 48 de 211 créditos.
- "Electivas": 1 de 3 cursos · 3 de 9 créditos.
- "Extracurriculares": 2 de 2 cursos · 4 de 4 créditos, con check verde y el texto "Completo".
- "Idioma": 0 de 6 créditos, con una casilla "Idioma inglés acreditado".

Debajo, una sección "Respaldo de tu avance" con dos botones secundarios: "Exportar" (descarga un archivo) e "Importar" (sube un archivo), y un mensaje de ejemplo: "Se importaron 10 cursos. Se ignoraron: XX-999".
```

---

## Qué revisar antes de exportar

- [ ] Las 10 columnas de semestres existen y los encabezados de serie son correctos.
- [ ] Cada estado tiene ícono y texto, no solo color.
- [ ] Los textos entre comillas de este documento aparecen idénticos.
- [ ] La malla en celular usa bloques plegables por semestre.
- [ ] Existen las variantes: detalle abierto, aviso al desmarcar, consecuencia al desaprobar, estados de la página y subir avance.
- [ ] El acceso tiene el recuadro reservado para Turnstile.
- [ ] Todo está en español.
