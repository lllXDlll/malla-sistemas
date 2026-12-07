# Spec Delta: acceso-vista

## MODIFIED Requirements

### Requirement: Estado de sesión en la barra superior
La barra superior de la malla SHALL mostrar un enlace "Iniciar sesión" hacia `acceso.html` cuando no hay sesión. Con sesión SHALL mostrar el nombre del usuario y un botón "Cerrar sesión".

Desde el primer pintado, la barra SHALL mostrar el estado de sesión recordado (ver "Estado de sesión recordado"). Cuando `GET /api/me` responde, SHALL mostrar el estado real.

#### Scenario: Invitado
- **WHEN** `GET /api/me` responde 401
- **THEN** la barra muestra "Iniciar sesión"

#### Scenario: Con sesión
- **WHEN** `GET /api/me` responde 200 con el nombre "Ana"
- **THEN** la barra muestra "Ana" y "Cerrar sesión"

## ADDED Requirements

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
