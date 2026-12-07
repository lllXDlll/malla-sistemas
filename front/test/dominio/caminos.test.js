// Casos D11, D12, D24 y D25 de docs/02-DOMINIO-MALLA.md (HU03).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { antecesores, caminosAlAprobar, consecuenciasAlDesaprobar, dependientes } from '../../public/js/dominio/caminos.js';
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

// Casos D14, D15 y D16 de docs/02-DOMINIO-MALLA.md (HU21, HU22).
test('D14 caminosAlAprobar IS-182 sin avance', () => {
  assert.deepEqual(caminosAlAprobar(cursos, {}, 'IS-182'), {
    seHabilitan: ['IS-281'],
    caminoAbierto: ['IS-282'],
    porCreditos: [],
    aristas: [{ desde: 'IS-182', hacia: 'IS-281' }, { desde: 'IS-281', hacia: 'IS-282' }],
  });
});

test('D15 caminosAlAprobar IS-181 con 61 créditos (pasa a 64)', () => {
  const resultado = caminosAlAprobar(cursos, { 'ZZ-061': 'aprobado' }, 'IS-181');
  assert.deepEqual(resultado.seHabilitan, ['IS-283', 'IS-380', 'IS-386']);
  assert.deepEqual(resultado.caminoAbierto, []);
  assert.deepEqual(resultado.porCreditos, ['IS-380', 'IS-386']);
  assert.deepEqual(resultado.aristas, [{ desde: 'IS-181', hacia: 'IS-283' }]);
});

test('D16 consecuenciasAlDesaprobar IS-482', () => {
  assert.deepEqual(consecuenciasAlDesaprobar(cursos, 'IS-482'), {
    bloqueados: ['IS-581', 'IS-582'],
    creditos: 6,
    aristas: [{ desde: 'IS-482', hacia: 'IS-581' }, { desde: 'IS-581', hacia: 'IS-582' }],
  });
});

test('caminosAlAprobar no modifica los estados recibidos', () => {
  const estados = { 'ZZ-061': 'aprobado' };
  caminosAlAprobar(cursos, estados, 'IS-181');
  assert.deepEqual(estados, { 'ZZ-061': 'aprobado' });
});
