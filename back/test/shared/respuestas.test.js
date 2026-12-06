import { test } from 'node:test';
import assert from 'node:assert/strict';
import { json, sinContenido, errorJson } from '../../src/shared/http/respuestas.js';

test('json responde con el estado, el cuerpo y el tipo de contenido', async () => {
  const respuesta = json({ a: 1 }, 201, { 'X-Prueba': 'si' });
  assert.equal(respuesta.status, 201);
  assert.equal(respuesta.headers.get('Content-Type'), 'application/json; charset=utf-8');
  assert.equal(respuesta.headers.get('X-Prueba'), 'si');
  assert.deepEqual(await respuesta.json(), { a: 1 });
});

test('json usa 200 por defecto', () => {
  assert.equal(json({}).status, 200);
});

test('sinContenido responde 204 sin cuerpo', async () => {
  const respuesta = sinContenido();
  assert.equal(respuesta.status, 204);
  assert.equal(await respuesta.text(), '');
});

test('errorJson arma el formato de error de la API', async () => {
  const respuesta = errorJson(404, 'no_encontrado', 'No existe.');
  assert.equal(respuesta.status, 404);
  assert.deepEqual(await respuesta.json(), { error: { codigo: 'no_encontrado', mensaje: 'No existe.' } });
});
