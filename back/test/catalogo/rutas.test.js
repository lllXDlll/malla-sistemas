import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRepositorioFalso } from './repositorio-falso.js';
import { crearModuloCatalogo } from '../../src/modules/catalogo/index.js';
import { crearRouter } from '../../src/shared/http/router.js';

function crearApi(opciones) {
  const catalogo = crearModuloCatalogo({ repositorio: crearRepositorioFalso(opciones) });
  const router = crearRouter(catalogo.rutas);
  return (ruta, metodo = 'GET') => router(new Request(`https://back.example${ruta}`, { method: metodo }));
}

test('GET /api/cursos responde 200 con la lista de cursos', async () => {
  const respuesta = await crearApi()('/api/cursos');
  assert.equal(respuesta.status, 200);
  const { cursos } = await respuesta.json();
  assert.equal(cursos.length, 7);
  assert.equal(cursos[0].codigo, 'IS-181');
  assert.equal(typeof cursos[0].electivo, 'boolean');
});

test('GET /api/cursos/IS-281 responde 200 con curso y desbloquea', async () => {
  const respuesta = await crearApi()('/api/cursos/IS-281');
  assert.equal(respuesta.status, 200);
  const cuerpo = await respuesta.json();
  assert.equal(cuerpo.curso.codigo, 'IS-281');
  assert.deepEqual(cuerpo.desbloquea, ['IS-282', 'IS-286', 'IS-381']);
});

test('GET /api/cursos/XX-999 responde 404 no_encontrado', async () => {
  const respuesta = await crearApi()('/api/cursos/XX-999');
  assert.equal(respuesta.status, 404);
  assert.equal((await respuesta.json()).error.codigo, 'no_encontrado');
});

test('GET /api/requisitos responde las 3 categorías', async () => {
  const respuesta = await crearApi()('/api/requisitos');
  assert.equal(respuesta.status, 200);
  assert.equal((await respuesta.json()).requisitos.length, 3);
});

test('POST /api/cursos responde 405 con Allow: GET', async () => {
  for (const ruta of ['/api/cursos', '/api/cursos/IS-281', '/api/requisitos']) {
    const respuesta = await crearApi()(ruta, 'POST');
    assert.equal(respuesta.status, 405, ruta);
    assert.equal(respuesta.headers.get('Allow'), 'GET', ruta);
  }
});

test('un fallo del repositorio responde 500 genérico', async (t) => {
  t.mock.method(console, 'error', () => {});
  const respuesta = await crearApi({ fallo: new Error('D1_ERROR: network') })('/api/cursos');
  assert.equal(respuesta.status, 500);
  const cuerpo = await respuesta.json();
  assert.equal(cuerpo.error.codigo, 'error_interno');
  assert.doesNotMatch(cuerpo.error.mensaje, /D1/);
});

test('el módulo expone existeCurso y existenCursos', async () => {
  const catalogo = crearModuloCatalogo({ repositorio: crearRepositorioFalso() });
  assert.equal(await catalogo.existeCurso('IS-281'), true);
  assert.equal(await catalogo.existeCurso('XX-999'), false);
  assert.deepEqual(await catalogo.existenCursos(['IS-281', 'XX-999']), ['IS-281']);
});
