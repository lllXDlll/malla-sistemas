# acceso-vista Specification

## Purpose

Da al estudiante la página para crear su cuenta o entrar a ella, y le muestra en la barra superior de la malla si tiene la sesión iniciada y cómo cerrarla.

## Requirements

### Requirement: Página de acceso con dos pestañas
`acceso.html` SHALL ofrecer dos pestañas accesibles, "Iniciar sesión" y "Crear cuenta", con la estructura y el estilo de `stitch/acceso`. Cada control SHALL tener su `<label>`. Una sola pestaña está visible a la vez y se puede cambiar con teclado.

#### Scenario: Cambiar a registro
- **WHEN** el usuario activa la pestaña "Crear cuenta"
- **THEN** se ve el formulario de registro, se oculta el de ingreso y `aria-selected` se actualiza en ambas pestañas

### Requirement: Registro desde la página
El formulario de registro SHALL pedir nombre, correo y contraseña, e incluir el widget de Turnstile. Al tener éxito SHALL llevar a la malla (`index.html`) con la sesión iniciada. Si falla, SHALL mostrar el mensaje de la API junto al formulario sin borrar lo escrito, salvo la contraseña.

#### Scenario: Registro correcto
- **WHEN** el usuario completa datos válidos y resuelve Turnstile
- **THEN** entra a la malla y la barra superior muestra su nombre

#### Scenario: Correo repetido
- **WHEN** la API responde 409
- **THEN** se lee "Ya hay una cuenta con este correo" en un mensaje anunciado a lectores de pantalla

### Requirement: Ingreso desde la página
El formulario de ingreso SHALL enviar correo y contraseña. Al tener éxito SHALL llevar a la malla. Si falla, SHALL mostrar el mensaje de la API, por ejemplo "Correo o contraseña incorrectos" o "Cuenta bloqueada por 15 minutos". Mientras espera la respuesta, el botón de envío SHALL estar deshabilitado.

#### Scenario: Credenciales incorrectas
- **WHEN** la API responde 401
- **THEN** se muestra "Correo o contraseña incorrectos" y el usuario sigue en `acceso.html`

### Requirement: Estado de sesión en la barra superior
La barra superior de la malla SHALL mostrar un enlace "Iniciar sesión" hacia `acceso.html` cuando no hay sesión. Con sesión SHALL mostrar el nombre del usuario y un botón "Cerrar sesión".

Desde el primer pintado, la barra SHALL mostrar el estado de sesión recordado (ver "Estado de sesión recordado"). Cuando `GET /api/me` responde, SHALL mostrar el estado real.

#### Scenario: Invitado
- **WHEN** `GET /api/me` responde 401
- **THEN** la barra muestra "Iniciar sesión"

#### Scenario: Con sesión
- **WHEN** `GET /api/me` responde 200 con el nombre "Ana"
- **THEN** la barra muestra "Ana" y "Cerrar sesión"

### Requirement: Estado de sesión recordado
El navegador SHALL recordar el último estado de sesión conocido: invitado, o con sesión y el nombre visible. Nunca SHALL guardar el token, la contraseña ni el correo. Si no hay estado recordado, se asume invitado.

El estado recordado SHALL actualizarse:
- Cada vez que responde `GET /api/me`.
- Al iniciar sesión.
- Al crear una cuenta.
- Al cerrar sesión.

#### Scenario: Sesión recordada al cambiar de página
- **WHEN** "Ana" tiene sesión y pasa de `/` a `/planificador.html`
- **THEN** desde el primer pintado del planificador la barra muestra "Ana" y "Cerrar sesión", sin mostrar antes "Iniciar sesión" ni un espacio vacío

#### Scenario: Recién iniciada la sesión
- **WHEN** "Ana" inicia sesión en `acceso.html` y llega a la malla
- **THEN** desde el primer pintado de la malla la barra muestra "Ana" y "Cerrar sesión"

#### Scenario: La sesión venció en el servidor
- **WHEN** el estado recordado es "Ana" con sesión y `GET /api/me` responde 401
- **THEN** la barra cambia a "Iniciar sesión"
- **AND** en la siguiente página se muestra "Iniciar sesión" desde el primer pintado

#### Scenario: Cerrar sesión borra el nombre recordado
- **WHEN** "Ana" pulsa "Cerrar sesión"
- **THEN** el navegador ya no guarda su nombre y la siguiente página muestra "Iniciar sesión" desde el primer pintado

### Requirement: Cerrar sesión desde la malla
"Cerrar sesión" SHALL llamar a `POST /api/logout` y recargar la malla en modo invitado. Después se ve el avance del invitado guardado en ese navegador.

#### Scenario: Cerrar sesión
- **WHEN** el usuario pulsa "Cerrar sesión"
- **THEN** la barra vuelve a mostrar "Iniciar sesión" y al recargar sigue en modo invitado
