// Casos D13, D26 a D33 y D35 de docs/02-DOMINIO-MALLA.md (HU05, HU06).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aplicarCambio, normalizarEstados, semestreAprobable } from '../../public/js/dominio/coherencia.js';
import { CURSOS_PRUEBA as cursos } from './catalogo-prueba.js';

const A = 'aprobado';
const D = 'desaprobado';

test('D13 aplicarCambio: IS-281 a pendiente desmarca IS-282', () => {
  const r = aplicarCambio(cursos, { 'IS-182': A, 'IS-281': A, 'IS-282': A }, 'IS-281', 'pendiente');
  assert.deepEqual(r, { permitido: true, motivos: [], estados: { 'IS-182': A }, desmarcados: ['IS-282'] });
});

test('D26 aplicarCambio: IS-281 a desaprobado desmarca IS-282', () => {
  const r = aplicarCambio(cursos, { 'IS-182': A, 'IS-281': A, 'IS-282': A }, 'IS-281', 'desaprobado');
  assert.equal(r.permitido, true);
  assert.deepEqual(r.estados, { 'IS-182': A, 'IS-281': D });
  assert.deepEqual(r.desmarcados, ['IS-282']);
});

test('D27 aplicarCambio: bajar de 63 créditos desmarca IS-380 e IS-386', () => {
  const r = aplicarCambio(cursos, { 'ZZ-061': A, 'ZZ-002': A, 'IS-380': A, 'IS-386': A }, 'ZZ-002', 'pendiente');
  assert.deepEqual(r.estados, { 'ZZ-061': A });
  assert.deepEqual(r.desmarcados, ['IS-380', 'IS-386']);
});

test('D28 aplicarCambio: IS-282 bloqueado no se aprueba', () => {
  const r = aplicarCambio(cursos, {}, 'IS-282', 'aprobado');
  assert.deepEqual(r, {
    permitido: false,
    motivos: [{ tipo: 'prerrequisito', curso: 'IS-281' }],
    estados: {},
    desmarcados: [],
  });
});

test('D29 aplicarCambio: IS-380 con 61 créditos no se desaprueba', () => {
  const r = aplicarCambio(cursos, { 'ZZ-061': A }, 'IS-380', 'desaprobado');
  assert.equal(r.permitido, false);
  assert.deepEqual(r.motivos, [{ tipo: 'creditos', minimo: 63, faltan: 2 }]);
  assert.deepEqual(r.estados, { 'ZZ-061': A });
  assert.deepEqual(r.desmarcados, []);
});

test('D30 aplicarCambio: quitar IS-182 desmarca la cadena completa', () => {
  const r = aplicarCambio(cursos, { 'IS-182': A, 'IS-281': A, 'IS-282': D }, 'IS-182', 'pendiente');
  assert.deepEqual(r.estados, {});
  assert.deepEqual(r.desmarcados, ['IS-281', 'IS-282']);
});

test('D31 semestreAprobable: semestre 1 sin avance', () => {
  assert.equal(semestreAprobable(cursos, {}, 1), true);
});

test('D32 semestreAprobable: semestre 4 sin avance (IS-282 bloqueado)', () => {
  assert.equal(semestreAprobable(cursos, {}, 4), false);
});

test('D33 semestreAprobable: semestre 4 con IS-182 e IS-281 aprobados', () => {
  assert.equal(semestreAprobable(cursos, { 'IS-182': A, 'IS-281': A }, 4), true);
});

test('semestreAprobable: falso si todos sus cursos ya están aprobados', () => {
  assert.equal(semestreAprobable(cursos, { 'IS-182': A }, 2), false);
});

test('D35 normalizarEstados descarta lo inválido y aplica R14', () => {
  const r = normalizarEstados(cursos, { 'IS-282': A, 'XX-999': A, 'IS-181': 'otro' });
  assert.deepEqual(r, { estados: {}, desmarcados: ['IS-282'] });
});

test('aplicarCambio no modifica el diccionario recibido', () => {
  const estados = Object.freeze({ 'IS-182': A, 'IS-281': A, 'IS-282': A });
  const r = aplicarCambio(cursos, estados, 'IS-281', 'pendiente');
  assert.deepEqual(estados, { 'IS-182': A, 'IS-281': A, 'IS-282': A });
  assert.notEqual(r.estados, estados);
});

test('aplicarCambio sin desmarcados: aprobar un curso habilitado', () => {
  const r = aplicarCambio(cursos, { 'IS-182': A }, 'IS-281', 'aprobado');
  assert.deepEqual(r, { permitido: true, motivos: [], estados: { 'IS-182': A, 'IS-281': A }, desmarcados: [] });
});

test('aplicarCambio: pasar a pendiente siempre está permitido', () => {
  const r = aplicarCambio(cursos, {}, 'IS-282', 'pendiente');
  assert.deepEqual(r, { permitido: true, motivos: [], estados: {}, desmarcados: [] });
});

test('aplicarCambio: un desaprobado se conserva si cumple sus requisitos', () => {
  const r = aplicarCambio(cursos, { 'IS-182': A, 'FI-181': D }, 'IS-182', 'pendiente');
  assert.deepEqual(r.estados, { 'FI-181': D });
  assert.deepEqual(r.desmarcados, []);
});
