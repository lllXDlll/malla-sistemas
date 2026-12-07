// Casos D17 a D21 y D34 de docs/02-DOMINIO-MALLA.md (HU10, HU11, HU12): validarCarga (R11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarCarga } from '../../public/js/dominio/carga.js';
import { CURSOS_PRUEBA as cursos } from './catalogo-prueba.js';

const A = 'aprobado';
const CARGA_23 = ['LE-181', 'MA-181', 'FI-181', 'IS-181', 'IS-182', 'ZZ-003', 'ZZ-002'];

test('D17 validarCarga: 23 créditos sin invicto exceden el máximo de 22', () => {
  const resultado = validarCarga(cursos, {}, CARGA_23, { invicto: false });
  assert.equal(resultado.total, 23);
  assert.equal(resultado.maximo, 22);
  assert.deepEqual(resultado.errores, [{ tipo: 'excede_maximo', total: 23, maximo: 22 }]);
});

test('D18 validarCarga: la misma carga con invicto es válida (máximo 26)', () => {
  const resultado = validarCarga(cursos, {}, CARGA_23, { invicto: true });
  assert.equal(resultado.total, 23);
  assert.equal(resultado.maximo, 26);
  assert.deepEqual(resultado.errores, []);
});

test('D19 validarCarga: 11 créditos dan el aviso de bajo mínimo', () => {
  const resultado = validarCarga(cursos, {}, ['MA-181', 'FI-181', 'IS-181'], { invicto: false });
  assert.equal(resultado.total, 11);
  assert.deepEqual(resultado.avisos, [{ tipo: 'bajo_minimo', total: 11, minimo: 12 }]);
});

test('D20 validarCarga: IS-282 sin IS-281 aprobado no está habilitado', () => {
  const resultado = validarCarga(cursos, {}, ['IS-282'], { invicto: false });
  assert.ok(resultado.errores.some((error) => error.tipo === 'no_habilitado' && error.curso === 'IS-282'));
});

test('D21 validarCarga: IS-582 es no exonerable', () => {
  const resultado = validarCarga(cursos, { 'IS-482': A, 'IS-581': A }, ['IS-582']);
  assert.deepEqual(resultado.noExonerables, ['IS-582']);
});

test('D34 validarCarga: dos electivos en la carga dan mas_de_un_electivo', () => {
  const resultado = validarCarga(cursos, { 'ZZ-125': A, 'ZZ-001': A }, ['IS-884', 'IS-882'], { invicto: false });
  assert.equal(resultado.total, 6);
  assert.deepEqual(resultado.errores, [{ tipo: 'mas_de_un_electivo', cursos: ['IS-882', 'IS-884'] }]);
});

test('validarCarga: una carga vacía da total 0, sin errores y con el aviso de bajo mínimo', () => {
  const resultado = validarCarga(cursos, {}, []);
  assert.equal(resultado.total, 0);
  assert.equal(resultado.maximo, 22);
  assert.deepEqual(resultado.errores, []);
  assert.deepEqual(resultado.avisos, [{ tipo: 'bajo_minimo', total: 0, minimo: 12 }]);
  assert.deepEqual(resultado.noExonerables, []);
});

test('validarCarga: un curso desaprobado que cumple sus requisitos no da no_habilitado', () => {
  const resultado = validarCarga(cursos, { 'FI-181': 'desaprobado' }, ['FI-181']);
  assert.deepEqual(resultado.errores, []);
  assert.equal(resultado.total, 3);
});

test('validarCarga: un código desconocido da no_habilitado sin lanzar errores', () => {
  const resultado = validarCarga(cursos, {}, ['XX-999', 'MA-181']);
  assert.deepEqual(resultado.errores, [{ tipo: 'no_habilitado', curso: 'XX-999' }]);
  assert.equal(resultado.total, 5);
});

test('validarCarga: un curso aprobado en la carga no está habilitado', () => {
  const resultado = validarCarga(cursos, { 'MA-181': A }, ['MA-181']);
  assert.deepEqual(resultado.errores, [{ tipo: 'no_habilitado', curso: 'MA-181' }]);
});
