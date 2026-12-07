// Búsqueda y filtros de la malla (HU04), con el catálogo real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coincideCurso, normalizarTexto } from '../../public/js/dominio/busqueda.js';
import { CURSOS_REALES as cursos } from './catalogo-real.js';

const buscar = (criterio) => cursos.filter((curso) => coincideCurso(curso, criterio)).map((curso) => curso.codigo).sort();

test('normalizarTexto quita tildes, mayúsculas y espacios a los lados', () => {
  assert.equal(normalizarTexto('  Métodos NUMÉRICOS '), 'metodos numericos');
  assert.equal(normalizarTexto(undefined), '');
});

test('"tesis" deja solo IS-482 e IS-581', () => {
  assert.deepEqual(buscar({ texto: 'tesis' }), ['IS-482', 'IS-581']);
});

test('"METODOS" encuentra IS-385 "Métodos numéricos"', () => {
  assert.deepEqual(buscar({ texto: 'METODOS' }), ['IS-385']);
});

test('"is-28" busca por código', () => {
  assert.deepEqual(buscar({ texto: 'is-28' }), ['IS-281', 'IS-282', 'IS-283', 'IS-286']);
});

test('el filtro Electivos deja los 6 electivos', () => {
  assert.deepEqual(buscar({ filtro: 'electivo' }), ['IS-882', 'IS-883', 'IS-884', 'IS-885', 'IS-886', 'IS-888']);
});

test('el filtro por tipo deja solo ese tipo', () => {
  assert.ok(buscar({ filtro: 'general' }).length > 0);
  assert.ok(cursos.filter((curso) => coincideCurso(curso, { filtro: 'general' })).every((curso) => curso.tipo === 'general'));
});

test('"tesis" con Especialidad no deja ningún curso', () => {
  assert.deepEqual(buscar({ texto: 'tesis', filtro: 'especialidad' }), []);
});

test('sin texto y con Todos coinciden los 62 cursos', () => {
  assert.equal(buscar({}).length, 62);
  assert.equal(buscar({ texto: '   ', filtro: 'todos' }).length, 62);
});
