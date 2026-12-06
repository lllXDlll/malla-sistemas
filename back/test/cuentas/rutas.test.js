import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearModuloCuentas } from '../../src/modules/cuentas/index.js';
import { crearRouter } from '../../src/shared/http/router.js';
import {
  crearHasherFalso, crearRelojFalso, crearRepositorioUsuariosFalso, crearTokensFalsos, crearTurnstileFalso,
} from './falsos.js';

function crearApi() {
  const repositorio = crearRepositorioUsuariosFalso();
  const cuentas = crearModuloCuentas({
    env: {},
    repositorio,
    hasher: crearHasherFalso(),
    verificadorTurnstile: crearTurnstileFalso(),
    tokens: crearTokensFalsos(),
    reloj: crearRelojFalso(),
  });
  const router = crearRouter(cuentas.rutas);
  const pedir = (ruta, { metodo = 'GET', cuerpo, cookie } = {}) => {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    const body = cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo);
    return router(new Request(`https://back.example${ruta}`, { method: metodo, headers, body }));
  };
  return { pedir, repositorio, cuentas };
}

const ANA = { nombre: 'Ana', email: 'prueba-ana@correo.com', password: 'secreto123', turnstileToken: 'ok' };
const tokenDe = (respuesta) => /^sesion=([^;]*);/.exec(respuesta.headers.get('Set-Cookie'))[1];
const COOKIE_7_DIAS = /^sesion=[^;]+; HttpOnly; Secure; SameSite=Lax; Path=\/; Max-Age=604800$/;

function sinDatosInternos(cuerpo) {
  const texto = JSON.stringify(cuerpo);
  for (const prohibido of ['"id"', 'hash', 'sal', 'secreto123', 'password']) {
    assert.ok(!texto.includes(prohibido), `la respuesta incluye ${prohibido}: ${texto}`);
  }
}

test('POST /api/registro: 201, cookie de 7 días y { usuario }', async () => {
  const { pedir } = crearApi();
  const respuesta = await pedir('/api/registro', { metodo: 'POST', cuerpo: ANA });
  assert.equal(respuesta.status, 201);
  assert.match(respuesta.headers.get('Set-Cookie'), COOKIE_7_DIAS);
  const cuerpo = await respuesta.json();
  assert.deepEqual(cuerpo, { usuario: { nombre: 'Ana', email: 'prueba-ana@correo.com' } });
  sinDatosInternos(cuerpo);
});

test('POST /api/registro: 400 con cuerpo no JSON, contraseña corta o Turnstile rechazado; 409 repetido', async () => {
  const { pedir } = crearApi();
  for (const cuerpo of ['no-json', { ...ANA, password: '1234567' }, { ...ANA, turnstileToken: 'malo' }]) {
    const r = await pedir('/api/registro', { metodo: 'POST', cuerpo });
    assert.equal(r.status, 400);
    assert.equal((await r.json()).error.codigo, 'validacion');
  }
  await pedir('/api/registro', { metodo: 'POST', cuerpo: ANA });
  const repetido = await pedir('/api/registro', { metodo: 'POST', cuerpo: { ...ANA, email: 'PRUEBA-ana@correo.com' } });
  assert.equal(repetido.status, 409);
  assert.deepEqual((await repetido.json()).error, { codigo: 'conflicto', mensaje: 'Ya hay una cuenta con este correo' });
});

test('POST /api/login: 200 con cookie, 401 con mensaje único y 429 al bloquearse', async () => {
  const { pedir } = crearApi();
  await pedir('/api/registro', { metodo: 'POST', cuerpo: ANA });

  const ok = await pedir('/api/login', { metodo: 'POST', cuerpo: { email: ANA.email, password: 'secreto123' } });
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('Set-Cookie'), COOKIE_7_DIAS);
  const cuerpo = await ok.json();
  assert.deepEqual(cuerpo, { usuario: { nombre: 'Ana', email: 'prueba-ana@correo.com' } });
  sinDatosInternos(cuerpo);

  const inexistente = await pedir('/api/login', { metodo: 'POST', cuerpo: { email: 'nadie@x.com', password: 'secreto123' } });
  assert.equal(inexistente.status, 401);
  assert.deepEqual((await inexistente.json()).error, { codigo: 'no_autenticado', mensaje: 'Correo o contraseña incorrectos' });

  for (let i = 0; i < 5; i++) {
    const mal = await pedir('/api/login', { metodo: 'POST', cuerpo: { email: ANA.email, password: 'mal' } });
    assert.equal(mal.status, 401);
    assert.equal((await mal.json()).error.mensaje, 'Correo o contraseña incorrectos');
  }
  const bloqueado = await pedir('/api/login', { metodo: 'POST', cuerpo: { email: ANA.email, password: 'secreto123' } });
  assert.equal(bloqueado.status, 429);
  assert.deepEqual((await bloqueado.json()).error, { codigo: 'bloqueado', mensaje: 'Cuenta bloqueada por 15 minutos' });
  assert.equal(bloqueado.headers.get('Set-Cookie'), null);
});

test('GET /api/me: 200 con la cookie del registro, 401 sin cookie o con token desconocido', async () => {
  const { pedir } = crearApi();
  const registro = await pedir('/api/registro', { metodo: 'POST', cuerpo: ANA });
  const cookie = `otra=1; sesion=${tokenDe(registro)}`;
  const me = await pedir('/api/me', { cookie });
  assert.equal(me.status, 200);
  const cuerpo = await me.json();
  assert.deepEqual(cuerpo, { usuario: { nombre: 'Ana', email: 'prueba-ana@correo.com' } });
  sinDatosInternos(cuerpo);
  assert.equal((await pedir('/api/me')).status, 401);
  assert.equal((await pedir('/api/me', { cookie: 'sesion=inventado' })).status, 401);
});

test('POST /api/logout: 204 con cookie vencida; luego la misma cookie da 401; sin sesión da 401', async () => {
  const { pedir, repositorio } = crearApi();
  const cookie = `sesion=${tokenDe(await pedir('/api/registro', { metodo: 'POST', cuerpo: ANA }))}`;
  const salida = await pedir('/api/logout', { metodo: 'POST', cookie });
  assert.equal(salida.status, 204);
  assert.equal(salida.headers.get('Set-Cookie'), 'sesion=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
  assert.equal(repositorio.sesiones.size, 0);
  assert.equal((await pedir('/api/me', { cookie })).status, 401);
  const sinSesion = await pedir('/api/logout', { metodo: 'POST' });
  assert.equal(sinSesion.status, 401);
  assert.equal((await sinSesion.json()).error.codigo, 'no_autenticado');
});

test('métodos no admitidos: 405 con Allow', async () => {
  const { pedir } = crearApi();
  const r1 = await pedir('/api/login');
  assert.equal(r1.status, 405);
  assert.equal(r1.headers.get('Allow'), 'POST');
  const r2 = await pedir('/api/me', { metodo: 'POST' });
  assert.equal(r2.status, 405);
  assert.equal(r2.headers.get('Allow'), 'GET');
});

test('usuarioDeSesion sale de la cookie e ignora un usuarioId en el cuerpo', async () => {
  const { pedir, cuentas } = crearApi();
  const token = tokenDe(await pedir('/api/registro', { metodo: 'POST', cuerpo: ANA }));
  const peticion = new Request('https://back.example/api/progreso', {
    method: 'PUT', headers: { Cookie: `sesion=${token}` }, body: JSON.stringify({ usuarioId: 'otro' }),
  });
  const usuario = await cuentas.usuarioDeSesion(peticion);
  assert.equal(usuario.nombre, 'Ana');
  assert.notEqual(usuario.id, 'otro');
});
