import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerJson } from '../../src/shared/http/cuerpo.js';
import { ErrorValidacion } from '../../src/shared/errores-dominio.js';

const pedir = (cuerpo) => new Request('https://back.example/api/login', { method: 'POST', body: cuerpo });

test('leerJson devuelve el objeto', async () => {
  assert.deepEqual(await leerJson(pedir('{"email":"a@b.c"}')), { email: 'a@b.c' });
});

test('leerJson rechaza cuerpo vacío, texto, arreglo y null', async () => {
  for (const cuerpo of [undefined, 'hola', '[1]', 'null', '3']) {
    await assert.rejects(leerJson(pedir(cuerpo)), ErrorValidacion);
  }
});
