import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

// D1 falso que falla si alguien lo consulta: estas rutas no deben tocar la base.
const env = { DB: { prepare() { throw new Error('no debería consultar D1'); } } };
const pedir = (ruta, metodo = 'GET') => worker.fetch(new Request(`https://back.example${ruta}`, { method: metodo }), env);

test('una ruta fuera de /api/ responde 404 JSON', async () => {
  const respuesta = await pedir('/');
  assert.equal(respuesta.status, 404);
  assert.match(respuesta.headers.get('Content-Type'), /application\/json/);
  assert.equal((await respuesta.json()).error.codigo, 'no_encontrado');
});

test('GET /api/inexistente responde 404 JSON', async () => {
  const respuesta = await pedir('/api/inexistente');
  assert.equal(respuesta.status, 404);
  assert.equal((await respuesta.json()).error.codigo, 'no_encontrado');
});

test('POST /api/cursos responde 405 con Allow: GET', async () => {
  const respuesta = await pedir('/api/cursos', 'POST');
  assert.equal(respuesta.status, 405);
  assert.equal(respuesta.headers.get('Allow'), 'GET');
});

test('las rutas del catálogo están conectadas al binding DB', async (t) => {
  t.mock.method(console, 'error', () => {});
  const respuesta = await pedir('/api/cursos');
  assert.equal(respuesta.status, 500);
  assert.equal((await respuesta.json()).error.codigo, 'error_interno');
});

test('las rutas de cuentas están conectadas: /api/me sin cookie da 401 sin tocar D1', async () => {
  const respuesta = await pedir('/api/me');
  assert.equal(respuesta.status, 401);
  assert.equal((await respuesta.json()).error.codigo, 'no_autenticado');
});

test('las rutas de progreso están conectadas: GET /api/progreso sin cookie da 401 sin tocar D1', async () => {
  const respuesta = await pedir('/api/progreso');
  assert.equal(respuesta.status, 401);
  assert.equal((await respuesta.json()).error.codigo, 'no_autenticado');
});
