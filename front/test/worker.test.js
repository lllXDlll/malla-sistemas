import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

function bindingFalso(nombre) {
  const llamadas = [];
  return {
    llamadas,
    fetch: async (request) => {
      llamadas.push(request);
      return new Response(nombre);
    },
  };
}

test('reenvía /api/* al back sin modificar la petición', async () => {
  const env = { API: bindingFalso('api'), ASSETS: bindingFalso('assets') };
  const request = new Request('https://front.example/api/cursos?x=1', { method: 'POST' });
  const respuesta = await worker.fetch(request, env);
  assert.equal(await respuesta.text(), 'api');
  assert.equal(env.API.llamadas[0], request);
  assert.equal(env.ASSETS.llamadas.length, 0);
});

test('entrega el resto de rutas desde los assets', async () => {
  for (const ruta of ['/', '/index.html', '/js/main.js', '/apis', '/api']) {
    const env = { API: bindingFalso('api'), ASSETS: bindingFalso('assets') };
    const respuesta = await worker.fetch(new Request(`https://front.example${ruta}`), env);
    assert.equal(await respuesta.text(), 'assets', ruta);
    assert.equal(env.API.llamadas.length, 0, ruta);
  }
});
