# cuentas-api Specification

## Purpose

Permite que cada estudiante tenga su propia cuenta: registrarse, iniciar y cerrar sesión y saber quién hace cada petición, para que solo él vea y cambie su avance.

## Requirements

### Requirement: Registro con validaciones
`POST /api/registro` SHALL validar las siguientes reglas y responder 400 `validacion` si alguna falla:

- `nombre`: de 1 a 100 caracteres, sin contar los espacios de los extremos.
- `email`: con formato de correo válido. Se acepta cualquier dominio (P10).
- `password`: de al menos 8 caracteres.
- `turnstileToken`: aceptado por Turnstile en el back.

#### Scenario: Contraseña corta
- **WHEN** se registra con `password` de 7 caracteres
- **THEN** responde 400 con `error.codigo` `validacion` y no crea ninguna fila

#### Scenario: Turnstile rechazado
- **WHEN** el verificador de Turnstile rechaza el `turnstileToken`
- **THEN** responde 400 con el mensaje "No pudimos verificar que no eres un robot" y no crea la cuenta

#### Scenario: Correo con formato inválido
- **WHEN** `email` es `"sin-arroba"`
- **THEN** responde 400 `validacion`

### Requirement: Correo único sin distinguir mayúsculas
El registro SHALL rechazar un correo que ya exista, sin distinguir mayúsculas, con 409 `conflicto` y el mensaje "Ya hay una cuenta con este correo".

#### Scenario: Mismo correo en mayúsculas
- **WHEN** existe `prueba-ana@correo.com` y se registra `Prueba-Ana@Correo.com`
- **THEN** responde 409 con "Ya hay una cuenta con este correo"

### Requirement: Contraseña con hash y sal
La contraseña SHALL guardarse solo como hash PBKDF2-SHA256, con una sal aleatoria de 16 bytes por usuario. Nunca se guarda ni se devuelve en texto plano. La comparación de hashes SHALL hacerse en tiempo constante.

#### Scenario: Fila de usuario
- **WHEN** se crea una cuenta
- **THEN** su fila en `usuarios` tiene `password_hash` y `password_salt` en base64, y ningún campo contiene la contraseña

#### Scenario: Mismas contraseñas, hashes distintos
- **WHEN** dos cuentas usan la misma contraseña
- **THEN** sus `password_salt` y `password_hash` son distintos

### Requirement: Registro inicia sesión
Un registro exitoso SHALL responder 201 con la cookie de sesión y el cuerpo `{ usuario: { nombre, email } }`.

#### Scenario: Registro correcto
- **WHEN** se registra con datos válidos y un token de Turnstile aceptado
- **THEN** responde 201, envía `Set-Cookie: sesion=...` y la cuenta queda con sesión iniciada

### Requirement: Cookie de sesión
La cookie SHALL llamarse `sesion` y su valor SHALL ser un token aleatorio de 32 bytes en base64url. Lleva los atributos `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`. En D1 SHALL guardarse solo el SHA-256 del token en hexadecimal, con su vencimiento a 7 días.

#### Scenario: Atributos de la cookie
- **WHEN** un login o un registro tienen éxito
- **THEN** `Set-Cookie` incluye `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` y `Max-Age=604800`

#### Scenario: Token no guardado en claro
- **WHEN** se crea una sesión
- **THEN** la fila de `sesiones` guarda el SHA-256 del token y no el token

### Requirement: Login con mensaje único de fallo
`POST /api/login` SHALL aceptar `email` y `password`. Si el correo no existe o la contraseña es incorrecta, SHALL responder 401 con el mensaje "Correo o contraseña incorrectos", el mismo en los dos casos. Con credenciales correctas SHALL responder 200, enviar la cookie, devolver el mismo cuerpo que el registro y poner `intentos_fallidos` en 0.

#### Scenario: Contraseña incorrecta
- **WHEN** la contraseña no coincide
- **THEN** responde 401 "Correo o contraseña incorrectos" e `intentos_fallidos` sube en 1

#### Scenario: Correo inexistente
- **WHEN** el correo no tiene cuenta
- **THEN** responde 401 con el mismo mensaje

#### Scenario: Login correcto
- **WHEN** el correo, sin distinguir mayúsculas, y la contraseña son correctos
- **THEN** responde 200 con la cookie y `{ usuario: { nombre, email } }`

#### Scenario: Cuerpo incompleto
- **WHEN** falta `email` o `password`
- **THEN** responde 400 `validacion`

### Requirement: Bloqueo por intentos fallidos
El quinto intento fallido seguido SHALL fijar `bloqueado_hasta` en ahora más 15 minutos y poner `intentos_fallidos` en 0. Mientras `bloqueado_hasta` esté en el futuro, el login SHALL responder 429 `bloqueado` con "Cuenta bloqueada por 15 minutos" sin revisar la contraseña.

#### Scenario: Quinto fallo
- **WHEN** una cuenta acumula su quinto intento fallido
- **THEN** responde 401 y la cuenta queda bloqueada 15 minutos

#### Scenario: Intento durante el bloqueo
- **WHEN** se intenta entrar con la contraseña correcta a una cuenta bloqueada
- **THEN** responde 429 "Cuenta bloqueada por 15 minutos" y no crea sesión

#### Scenario: Bloqueo vencido
- **WHEN** ya pasó `bloqueado_hasta` y la contraseña es correcta
- **THEN** responde 200

### Requirement: Cerrar sesión
`POST /api/logout` SHALL borrar la sesión de D1 y responder 204 con la cookie `sesion` vacía y `Max-Age=0`. Sin una sesión válida SHALL responder 401.

#### Scenario: Logout con sesión
- **WHEN** se llama con una cookie válida
- **THEN** responde 204, la fila de `sesiones` ya no existe y la misma cookie da 401 en `GET /api/me`

#### Scenario: Logout sin sesión
- **WHEN** se llama sin cookie
- **THEN** responde 401 `no_autenticado`

### Requirement: Usuario actual
`GET /api/me` SHALL responder 200 con `{ usuario: { nombre, email } }` si la cookie corresponde a una sesión vigente. Responde 401 `no_autenticado` si no hay cookie, si el token no está registrado o si la sesión venció.

#### Scenario: Sesión vencida
- **WHEN** la sesión de la cookie tiene `expira_en` en el pasado
- **THEN** responde 401

#### Scenario: Token desconocido
- **WHEN** la cookie trae un token que no está en `sesiones`
- **THEN** responde 401

### Requirement: Usuario siempre desde la sesión
El back SHALL obtener la identidad del usuario solo de la cookie de sesión. Nunca la toma del cuerpo, de la URL ni de otra cabecera, y no devuelve el identificador interno del usuario en ninguna respuesta.

#### Scenario: Identificador en el cuerpo
- **WHEN** una petición trae un campo `usuarioId` en el cuerpo
- **THEN** el campo se ignora y el usuario es el de la cookie
