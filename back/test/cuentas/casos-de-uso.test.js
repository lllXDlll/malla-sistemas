import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRegistrarUsuario } from '../../src/modules/cuentas/application/registrar-usuario.js';
import { crearIniciarSesion } from '../../src/modules/cuentas/application/iniciar-sesion.js';
import { crearCerrarSesion } from '../../src/modules/cuentas/application/cerrar-sesion.js';
import { crearObtenerUsuarioDeSesion } from '../../src/modules/cuentas/application/obtener-usuario-de-sesion.js';
import {
  ErrorBloqueado, ErrorConflicto, ErrorNoAutenticado, ErrorValidacion,
} from '../../src/shared/errores-dominio.js';
import {
  crearHasherFalso, crearRelojFalso, crearRepositorioUsuariosFalso, crearTokensFalsos, crearTurnstileFalso,
} from './falsos.js';

function crearCuentas({ turnstileAcepta = true } = {}) {
  const deps = {
    repositorio: crearRepositorioUsuariosFalso(),
    hasher: crearHasherFalso(),
    tokens: crearTokensFalsos(),
    reloj: crearRelojFalso(),
    verificadorTurnstile: crearTurnstileFalso(turnstileAcepta),
  };
  const obtenerUsuarioDeSesion = crearObtenerUsuarioDeSesion(deps);
  return {
    ...deps,
    registrar: crearRegistrarUsuario(deps),
    entrar: crearIniciarSesion(deps),
    salir: crearCerrarSesion({ ...deps, obtenerUsuarioDeSesion }),
    quienSoy: obtenerUsuarioDeSesion,
  };
}

const ANA = { nombre: 'Ana', email: 'prueba-ana@correo.com', password: 'secreto123', turnstileToken: 'ok' };

test('registro correcto: guarda hash y sal (nunca la contraseña) y abre sesión', async () => {
  const c = crearCuentas();
  const { usuario, token } = await c.registrar(ANA);
  assert.deepEqual(usuario, { nombre: 'Ana', email: 'prueba-ana@correo.com' });
  const [guardado] = c.repositorio.usuarios.values();
  assert.equal(guardado.passwordHash, 'hash(secreto123,sal1)');
  assert.equal(guardado.passwordSalt, 'sal1');
  assert.ok(!Object.values(guardado).includes('secreto123'));
  assert.equal(c.repositorio.sesiones.get(`H(${token})`).expiraEn, '2026-12-13T10:00:00.000Z');
  assert.deepEqual(await c.quienSoy(token), { id: guardado.id, nombre: 'Ana', email: 'prueba-ana@correo.com' });
});

test('registro con el mismo correo en mayúsculas: 409 "Ya hay una cuenta con este correo"', async () => {
  const c = crearCuentas();
  await c.registrar(ANA);
  await assert.rejects(
    c.registrar({ ...ANA, email: 'Prueba-Ana@Correo.com' }),
    (e) => e instanceof ErrorConflicto && e.message === 'Ya hay una cuenta con este correo',
  );
  assert.equal(c.repositorio.usuarios.size, 1);
});

test('si la inserción choca con el índice único también es 409', async () => {
  const c = crearCuentas();
  c.repositorio.buscarPorEmail = async () => null; // carrera: otro registro entró entre la lectura y la inserción
  await c.registrar(ANA);
  await assert.rejects(c.registrar(ANA), ErrorConflicto);
});

test('Turnstile rechazado: 400 con su mensaje y sin tocar el repositorio', async () => {
  const c = crearCuentas({ turnstileAcepta: false });
  await assert.rejects(
    c.registrar(ANA),
    (e) => e instanceof ErrorValidacion && e.message === 'No pudimos verificar que no eres un robot',
  );
  assert.deepEqual(c.repositorio.llamadas, []);
});

test('datos inválidos: 400 antes de llamar a Turnstile', async () => {
  const c = crearCuentas();
  await assert.rejects(c.registrar({ ...ANA, password: '1234567' }), ErrorValidacion);
  assert.equal(c.verificadorTurnstile.llamadas, 0);
});

test('login correcto sin distinguir mayúsculas: sesión nueva y mismo cuerpo que el registro', async () => {
  const c = crearCuentas();
  await c.registrar(ANA);
  const { usuario, token } = await c.entrar({ email: 'PRUEBA-ANA@correo.com', password: 'secreto123' });
  assert.deepEqual(usuario, { nombre: 'Ana', email: 'prueba-ana@correo.com' });
  assert.equal((await c.quienSoy(token)).nombre, 'Ana');
});

test('mismo mensaje para correo inexistente y contraseña incorrecta; el inexistente también calcula un hash', async () => {
  const c = crearCuentas();
  await c.registrar(ANA);
  const esCredencial = (e) => e instanceof ErrorNoAutenticado && e.message === 'Correo o contraseña incorrectos';
  await assert.rejects(c.entrar({ email: 'nadie@correo.com', password: 'secreto123' }), esCredencial);
  assert.equal(c.hasher.simulaciones, 1);
  await assert.rejects(c.entrar({ email: ANA.email, password: 'otra-cosa' }), esCredencial);
  assert.equal([...c.repositorio.usuarios.values()][0].intentosFallidos, 1);
});

test('login correcto vuelve los intentos a 0', async () => {
  const c = crearCuentas();
  await c.registrar(ANA);
  await assert.rejects(c.entrar({ email: ANA.email, password: 'mal' }), ErrorNoAutenticado);
  await assert.rejects(c.entrar({ email: ANA.email, password: 'mal' }), ErrorNoAutenticado);
  await c.entrar({ email: ANA.email, password: 'secreto123' });
  assert.equal([...c.repositorio.usuarios.values()][0].intentosFallidos, 0);
});

test('5 fallos bloquean 15 minutos: 429 sin revisar la contraseña; al vencer, entra', async () => {
  const c = crearCuentas();
  await c.registrar(ANA);
  for (let i = 0; i < 5; i++) {
    await assert.rejects(c.entrar({ email: ANA.email, password: 'mal' }), ErrorNoAutenticado);
  }
  const cuenta = [...c.repositorio.usuarios.values()][0];
  assert.equal(cuenta.intentosFallidos, 0);
  assert.equal(cuenta.bloqueadoHasta, '2026-12-06T10:15:00.000Z');

  const verificacionesAntes = c.hasher.verificaciones;
  const sesionesAntes = c.repositorio.sesiones.size;
  await assert.rejects(
    c.entrar({ email: ANA.email, password: 'secreto123' }),
    (e) => e instanceof ErrorBloqueado && e.message === 'Cuenta bloqueada por 15 minutos',
  );
  assert.equal(c.hasher.verificaciones, verificacionesAntes);
  assert.equal(c.repositorio.sesiones.size, sesionesAntes);

  c.reloj.avanzarMinutos(15);
  await c.entrar({ email: ANA.email, password: 'secreto123' });
  assert.equal(cuenta.bloqueadoHasta, null);
});

test('login sin email o password: 400', async () => {
  const c = crearCuentas();
  await assert.rejects(c.entrar({ email: ANA.email }), ErrorValidacion);
});

test('logout borra la sesión; el mismo token ya no identifica a nadie', async () => {
  const c = crearCuentas();
  const { token } = await c.registrar(ANA);
  await c.salir(token);
  assert.equal(c.repositorio.sesiones.size, 0);
  await assert.rejects(c.quienSoy(token), ErrorNoAutenticado);
});

test('logout sin token o con token desconocido: 401', async () => {
  const c = crearCuentas();
  await assert.rejects(c.salir(null), ErrorNoAutenticado);
  await assert.rejects(c.salir('inventado'), ErrorNoAutenticado);
  assert.ok(!c.repositorio.llamadas.includes('borrarSesion'));
});

test('sesión vencida o token desconocido: 401', async () => {
  const c = crearCuentas();
  const { token } = await c.registrar(ANA);
  await assert.rejects(c.quienSoy('otro'), ErrorNoAutenticado);
  await assert.rejects(c.quienSoy(null), ErrorNoAutenticado);
  c.reloj.avanzarDias(7);
  await assert.rejects(c.quienSoy(token), ErrorNoAutenticado);
});
