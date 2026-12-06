// Casos D01 a D10 de docs/02-DOMINIO-MALLA.md (HU05, HU09, HU11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creditosAprobados, evaluarCurso, evaluarMalla } from '../../public/js/dominio/elegibilidad.js';
import { CURSOS_PRUEBA as cursos } from './catalogo-prueba.js';

const A = 'aprobado';
const D = 'desaprobado';

test('D01 creditosAprobados suma los cursos aprobados', () => {
  assert.equal(creditosAprobados(cursos, { 'MA-181': A, 'LE-181': A }), 8);
});

test('D02 creditosAprobados no suma los desaprobados', () => {
  assert.equal(creditosAprobados(cursos, { 'MA-181': A, 'LE-181': A, 'FI-181': D }), 8);
});

test('D03 creditosAprobados sin avance es 0', () => {
  assert.equal(creditosAprobados(cursos, {}), 0);
});

test('D04 evaluarMalla habilita IS-281 e IS-283 y bloquea IS-282 por IS-281', () => {
  const malla = evaluarMalla(cursos, { 'IS-181': A, 'IS-182': A });
  assert.equal(malla['IS-281'].situacion, 'habilitado');
  assert.equal(malla['IS-283'].situacion, 'habilitado');
  assert.equal(malla['IS-282'].situacion, 'bloqueado');
  assert.deepEqual(malla['IS-282'].motivos, [{ tipo: 'prerrequisito', curso: 'IS-281' }]);
});

test('D05 evaluarMalla bloquea IS-380 con 62 créditos (falta 1)', () => {
  const malla = evaluarMalla(cursos, { 'ZZ-061': A, 'ZZ-001': A });
  assert.equal(malla['IS-380'].situacion, 'bloqueado');
  assert.deepEqual(malla['IS-380'].motivos, [{ tipo: 'creditos', minimo: 63, faltan: 1 }]);
});

test('D06 evaluarMalla habilita IS-380 e IS-386 con 63 créditos', () => {
  const malla = evaluarMalla(cursos, { 'ZZ-061': A, 'ZZ-002': A });
  assert.equal(malla['IS-380'].situacion, 'habilitado');
  assert.equal(malla['IS-386'].situacion, 'habilitado');
});

test('D07 evaluarMalla sin avance: IS-282 con exactamente un motivo', () => {
  const malla = evaluarMalla(cursos, {});
  assert.equal(malla['IS-282'].situacion, 'bloqueado');
  assert.deepEqual(malla['IS-282'].motivos, [{ tipo: 'prerrequisito', curso: 'IS-281' }]);
});

test('D08 evaluarMalla: FI-181 desaprobado está habilitado y marcado', () => {
  const malla = evaluarMalla(cursos, { 'FI-181': D });
  assert.equal(malla['FI-181'].situacion, 'habilitado');
  assert.equal(malla['FI-181'].desaprobado, true);
  assert.deepEqual(malla['FI-181'].motivos, []);
});

test('D09 evaluarMalla bloquea IS-882 con 125 créditos (falta 1)', () => {
  const malla = evaluarMalla(cursos, { 'ZZ-125': A });
  assert.equal(malla['IS-882'].situacion, 'bloqueado');
  assert.deepEqual(malla['IS-882'].motivos, [{ tipo: 'creditos', minimo: 126, faltan: 1 }]);
});

test('D10 evaluarMalla: con 3 electivos aprobados, IS-885 es opcional', () => {
  const malla = evaluarMalla(cursos, { 'ZZ-125': A, 'ZZ-001': A, 'IS-882': A, 'IS-884': A, 'IS-883': A });
  assert.equal(malla['IS-885'].situacion, 'habilitado');
  assert.equal(malla['IS-885'].opcional, true);
});

test('evaluarMalla: un curso aprobado tiene situación aprobado y la evaluación completa', () => {
  const malla = evaluarMalla(cursos, { 'IS-182': A });
  assert.deepEqual(malla['IS-182'], {
    codigo: 'IS-182', situacion: 'aprobado', desaprobado: false, opcional: false, motivos: [],
  });
  assert.equal(Object.keys(malla).length, cursos.length);
});

test('evaluarCurso puede combinar motivos de prerrequisito y de créditos', () => {
  const curso = { ...cursos.find((c) => c.codigo === 'IS-282'), creditosMinimos: 10 };
  const indice = Object.fromEntries(cursos.map((c) => [c.codigo, c]));
  const evaluacion = evaluarCurso(curso, indice, {}, 0);
  assert.equal(evaluacion.situacion, 'bloqueado');
  assert.deepEqual(evaluacion.motivos, [
    { tipo: 'prerrequisito', curso: 'IS-281' },
    { tipo: 'creditos', minimo: 10, faltan: 10 },
  ]);
});
