import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearHasherPbkdf2, igualesEnTiempoConstante, ITERACIONES } from '../../src/modules/cuentas/infrastructure/hasher-pbkdf2.js';

const hasher = crearHasherPbkdf2({ iteraciones: 1000 });
const BASE64 = /^[A-Za-z0-9+/]+=*$/;

test('ITERACIONES es 100000 (P07)', () => {
  assert.equal(ITERACIONES, 100000);
});

test('derivar devuelve hash de 32 bytes y sal de 16 bytes en base64', async () => {
  const { hash, sal } = await hasher.derivar('secreto123');
  assert.match(hash, BASE64);
  assert.match(sal, BASE64);
  assert.equal(atob(hash).length, 32);
  assert.equal(atob(sal).length, 16);
});

test('la misma contraseña con distinta sal da hashes distintos', async () => {
  const a = await hasher.derivar('secreto123');
  const b = await hasher.derivar('secreto123');
  assert.notEqual(a.sal, b.sal);
  assert.notEqual(a.hash, b.hash);
});

test('verificar acepta la contraseña correcta y rechaza otra', async () => {
  const { hash, sal } = await hasher.derivar('secreto123');
  assert.equal(await hasher.verificar('secreto123', sal, hash), true);
  assert.equal(await hasher.verificar('secreto124', sal, hash), false);
});

test('simular siempre devuelve false', async () => {
  assert.equal(await hasher.simular('loquesea'), false);
});

test('igualesEnTiempoConstante compara contenido y largo', () => {
  assert.equal(igualesEnTiempoConstante(new Uint8Array([1, 2]), new Uint8Array([1, 2])), true);
  assert.equal(igualesEnTiempoConstante(new Uint8Array([1, 2]), new Uint8Array([1, 3])), false);
  assert.equal(igualesEnTiempoConstante(new Uint8Array([1, 2]), new Uint8Array([1, 2, 0])), false);
});
