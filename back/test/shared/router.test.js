import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRouter } from '../../src/shared/http/router.js';
import { json } from '../../src/shared/http/respuestas.js';
import { ErrorNoEncontrado } from '../../src/shared/errores-dominio.js';

const rutas = [
  { metodo: 'GET', patron: '/api/cursos', manejador: () => json({ lista: true }) },
  { metodo: 'GET', patron: '/api/cursos/:codigo', manejador: (_req, { parametros }) => json({ codigo: parametros.codigo }) },
  { metodo: 'PUT', patron: '/api/cursos/:codigo', manejador: () => json({ put: true }) },
  { metodo: 'GET', patron: '/api/falla', manejador: () => { throw new ErrorNoEncontrado('No hay.'); } },
  { metodo: 'GET', patron: '/api/roto', manejador: () => { throw new Error('detalle interno'); } },
];
const router = crearRouter(rutas);
const pedir = (ruta, metodo = 'GET') => router(new Request(`https://back.example${ruta}`, { method: metodo }));

test('encuentra una ruta fija', async () => {
  const respuesta = await pedir('/api/cursos');
  assert.equal(respuesta.status, 200);
  assert.deepEqual(await respuesta.json(), { lista: true });
});

test('extrae parámetros de la ruta, decodificados', async () => {
  const respuesta = await pedir('/api/cursos/IS-281');
  assert.deepEqual(await respuesta.json(), { codigo: 'IS-281' });
});

test('ruta inexistente responde 404 JSON', async () => {
  for (const ruta of ['/api/inexistente', '/api/cursos/IS-281/extra', '/api']) {
    const respuesta = await pedir(ruta);
    assert.equal(respuesta.status, 404, ruta);
    assert.equal((await respuesta.json()).error.codigo, 'no_encontrado', ruta);
  }
});

test('método no permitido responde 405 con Allow', async () => {
  const lista = await pedir('/api/cursos', 'POST');
  assert.equal(lista.status, 405);
  assert.equal(lista.headers.get('Allow'), 'GET');
  assert.equal((await lista.json()).error.codigo, 'metodo_no_permitido');

  const detalle = await pedir('/api/cursos/IS-281', 'DELETE');
  assert.equal(detalle.status, 405);
  assert.equal(detalle.headers.get('Allow'), 'GET, PUT');
});

test('los errores de dominio del manejador se traducen', async () => {
  const respuesta = await pedir('/api/falla');
  assert.equal(respuesta.status, 404);
  assert.equal((await respuesta.json()).error.mensaje, 'No hay.');
});

test('un error inesperado del manejador da 500 genérico', async (t) => {
  t.mock.method(console, 'error', () => {});
  const respuesta = await pedir('/api/roto');
  assert.equal(respuesta.status, 500);
  assert.equal((await respuesta.json()).error.codigo, 'error_interno');
});
