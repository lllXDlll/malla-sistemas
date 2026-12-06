import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

test('una ruta fuera de /api/ responde 404 JSON', async () => {
  const respuesta = await worker.fetch(new Request('https://back.example/'), {});
  assert.equal(respuesta.status, 404);
  assert.match(respuesta.headers.get('Content-Type'), /application\/json/);
  const cuerpo = await respuesta.json();
  assert.equal(cuerpo.error.codigo, 'no_encontrado');
});
