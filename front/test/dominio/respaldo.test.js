// Respaldo del avance en JSON (HU08).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRespaldo, leerRespaldo } from '../../public/js/dominio/respaldo.js';
import { CURSOS_PRUEBA as cursos } from './catalogo-prueba.js';

test('crearRespaldo: solo aprobados y desaprobados, ordenados por código', () => {
  assert.deepEqual(crearRespaldo({ 'MA-181': 'desaprobado', 'IS-181': 'aprobado', 'FI-181': 'pendiente' }), {
    progreso: [{ codigo: 'IS-181', estado: 'aprobado' }, { codigo: 'MA-181', estado: 'desaprobado' }],
  });
});

test('crearRespaldo: sin avance da una lista vacía', () => {
  assert.deepEqual(crearRespaldo({}), { progreso: [] });
});

test('crear y leer el mismo respaldo devuelve los mismos estados', () => {
  const estados = { 'IS-181': 'aprobado', 'IS-182': 'aprobado', 'MA-181': 'desaprobado' };
  const leido = leerRespaldo(cursos, JSON.parse(JSON.stringify(crearRespaldo(estados))));
  assert.deepEqual(leido, { valido: true, estados, ignorados: [] });
});

test('leerRespaldo: un código inexistente y un estado no válido van a ignorados', () => {
  const leido = leerRespaldo(cursos, { progreso: [
    { codigo: 'IS-181', estado: 'aprobado' },
    { codigo: 'XX-999', estado: 'aprobado' },
    { codigo: 'MA-181', estado: 'pendiente' },
  ] });
  assert.deepEqual(leido, { valido: true, estados: { 'IS-181': 'aprobado' }, ignorados: ['XX-999', 'MA-181'] });
});

test('leerRespaldo: un código repetido cuenta su primera fila', () => {
  const leido = leerRespaldo(cursos, { progreso: [
    { codigo: 'MA-181', estado: 'aprobado' },
    { codigo: 'MA-181', estado: 'desaprobado' },
  ] });
  assert.deepEqual(leido.estados, { 'MA-181': 'aprobado' });
  assert.deepEqual(leido.ignorados, []);
});

test('leerRespaldo: filas sin código de texto se descartan sin error', () => {
  const leido = leerRespaldo(cursos, { progreso: [null, 3, { estado: 'aprobado' }, { codigo: 5 }] });
  assert.deepEqual(leido, { valido: true, estados: {}, ignorados: [] });
});

test('leerRespaldo: algo que no es un respaldo no es válido', () => {
  for (const datos of [null, [], 'texto', { progreso: 3 }, {}]) {
    assert.equal(leerRespaldo(cursos, datos).valido, false, JSON.stringify(datos));
  }
});
