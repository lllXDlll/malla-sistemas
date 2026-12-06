// Casos D11, D12, D24 y D25 de docs/02-DOMINIO-MALLA.md (HU03).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { antecesores, dependientes } from '../../public/js/dominio/caminos.js';
import { CURSOS_PRUEBA as cursos } from './catalogo-prueba.js';

test('D11 dependientes de IS-482', () => {
  assert.deepEqual(dependientes(cursos, 'IS-482'), ['IS-581', 'IS-582']);
});

test('D12 dependientes de IS-182', () => {
  assert.deepEqual(dependientes(cursos, 'IS-182'), ['IS-281', 'IS-282']);
});

test('D24 antecesores de IS-582', () => {
  assert.deepEqual(antecesores(cursos, 'IS-582'), ['IS-482', 'IS-581']);
});

test('D25 antecesores de IS-182', () => {
  assert.deepEqual(antecesores(cursos, 'IS-182'), []);
});

test('el orden es por semestre y luego por código, no alfabético', () => {
  const extra = [
    { codigo: 'AA-900', semestre: 9, prerrequisitos: ['ZZ-100'] },
    { codigo: 'BB-200', semestre: 2, prerrequisitos: ['ZZ-100'] },
    { codigo: 'ZZ-100', semestre: 1, prerrequisitos: [] },
  ];
  assert.deepEqual(dependientes(extra, 'ZZ-100'), ['BB-200', 'AA-900']);
});
