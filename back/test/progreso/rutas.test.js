import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearModuloCuentas } from '../../src/modules/cuentas/index.js';
import { crearModuloProgreso } from '../../src/modules/progreso/index.js';
import { crearRouter } from '../../src/shared/http/router.js';
import {
  crearHasherFalso, crearRelojFalso, crearRepositorioUsuariosFalso, crearTokensFalsos, crearTurnstileFalso,
} from '../cuentas/falsos.js';
import { crearCatalogoFalso, crearRepositorioProgresoFalso } from './falsos.js';

function crearApi() {
  const reloj = crearRelojFalso();
  const cuentas = crearModuloCuentas({
    env: {}, repositorio: crearRepositorioUsuariosFalso(), hasher: crearHasherFalso(),
    verificadorTurnstile: crearTurnstileFalso(), tokens: crearTokensFalsos(), reloj,
  });
  const repositorio = crearRepositorioProgresoFalso();
  const progreso = crearModuloProgreso({ env: {}, catalogo: crearCatalogoFalso(), cuentas, repositorio, reloj });
  const router = crearRouter([...cuentas.rutas, ...progreso.rutas]);
  const pedir = (ruta, { metodo = 'GET', cuerpo, cookie } = {}) => router(new Request(`https://back.example${ruta}`, {
    method: metodo,
    headers: cookie ? { Cookie: cookie } : {},
    body: cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
  }));
  const crearCuenta = async (email) => {
    const r = await pedir('/api/registro', { metodo: 'POST', cuerpo: { nombre: 'X', email, password: 'secreto123', turnstileToken: 'ok' } });
    return /^(sesion=[^;]*);/.exec(r.headers.get('Set-Cookie'))[1];
  };
  return { pedir, crearCuenta, repositorio, reloj };
}

test('sin cookie las tres rutas responden 401 y no escriben', async () => {
  const { pedir, repositorio } = crearApi();
  for (const [ruta, metodo, cuerpo] of [
    ['/api/progreso', 'GET'],
    ['/api/progreso/IS-281', 'PUT', { estado: 'aprobado' }],
    ['/api/progreso/IS-281', 'PUT', 'no-json'],
    ['/api/progreso/IS-281', 'DELETE'],
  ]) {
    const r = await pedir(ruta, { metodo, cuerpo });
    assert.equal(r.status, 401, `${metodo} ${ruta}`);
    assert.equal((await r.json()).error.codigo, 'no_autenticado');
  }
  assert.equal(repositorio.filas.size, 0);
});

test('sesión vencida al guardar: 401 y sin filas', async () => {
  const { pedir, crearCuenta, repositorio, reloj } = crearApi();
  const cookie = await crearCuenta('prueba-a@x.com');
  reloj.avanzarDias(8);
  const r = await pedir('/api/progreso/IS-281', { metodo: 'PUT', cuerpo: { estado: 'aprobado' }, cookie });
  assert.equal(r.status, 401);
  assert.equal(repositorio.filas.size, 0);
});

test('PUT 200 con codigo, estado y actualizadoEn; GET lo lista; DELETE 204 lo quita', async () => {
  const { pedir, crearCuenta } = crearApi();
  const cookie = await crearCuenta('prueba-a@x.com');
  assert.deepEqual(await (await pedir('/api/progreso', { cookie })).json(), { progreso: [] });

  const put = await pedir('/api/progreso/IS-281', { metodo: 'PUT', cuerpo: { estado: 'aprobado' }, cookie });
  assert.equal(put.status, 200);
  assert.deepEqual(await put.json(), { codigo: 'IS-281', estado: 'aprobado', actualizadoEn: '2026-12-06T10:00:00.000Z' });
  assert.deepEqual((await (await pedir('/api/progreso', { cookie })).json()).progreso,
    [{ codigo: 'IS-281', estado: 'aprobado', actualizadoEn: '2026-12-06T10:00:00.000Z' }]);

  const del = await pedir('/api/progreso/IS-281', { metodo: 'DELETE', cookie });
  assert.equal(del.status, 204);
  assert.equal(await del.text(), '');
  assert.deepEqual((await (await pedir('/api/progreso', { cookie })).json()).progreso, []);
  assert.equal((await pedir('/api/progreso/IS-281', { metodo: 'DELETE', cookie })).status, 204);
});

test('PUT con estado inválido o cuerpo no JSON: 400; curso inexistente: 404', async () => {
  const { pedir, crearCuenta } = crearApi();
  const cookie = await crearCuenta('prueba-a@x.com');
  for (const cuerpo of [{ estado: 'pendiente' }, {}, 'no-json']) {
    const r = await pedir('/api/progreso/IS-281', { metodo: 'PUT', cuerpo, cookie });
    assert.equal(r.status, 400);
    assert.equal((await r.json()).error.codigo, 'validacion');
  }
  const r = await pedir('/api/progreso/XX-999', { metodo: 'PUT', cuerpo: { estado: 'aprobado' }, cookie });
  assert.equal(r.status, 404);
  assert.equal((await r.json()).error.codigo, 'no_encontrado');
});

test('dos cuentas no ven ni cambian el avance de la otra', async () => {
  const { pedir, crearCuenta } = crearApi();
  const a = await crearCuenta('prueba-a@x.com');
  const b = await crearCuenta('prueba-b@x.com');
  await pedir('/api/progreso/IS-281', { metodo: 'PUT', cuerpo: { estado: 'aprobado', usuarioId: 'otro' }, cookie: a });
  assert.deepEqual((await (await pedir('/api/progreso', { cookie: b })).json()).progreso, []);
  await pedir('/api/progreso/IS-281', { metodo: 'DELETE', cookie: b });
  assert.equal((await (await pedir('/api/progreso', { cookie: a })).json()).progreso.length, 1);
});

test('POST /api/progreso/IS-281: 405 con Allow: DELETE, PUT', async () => {
  const { pedir } = crearApi();
  const r = await pedir('/api/progreso/IS-281', { metodo: 'POST' });
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('Allow'), 'DELETE, PUT');
});
