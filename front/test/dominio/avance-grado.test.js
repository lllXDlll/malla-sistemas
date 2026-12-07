// Casos D22 y D23 de docs/02-DOMINIO-MALLA.md (HU07). Requisitos de docs/03-DATOS.md sección 4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanceGrado } from '../../public/js/dominio/avance-grado.js';
import { CURSOS_PRUEBA as cursos } from './catalogo-prueba.js';

const REQUISITOS = [
  { categoria: 'obligatorias', cantidad: 56, creditos: 202 },
  { categoria: 'electivas', cantidad: 3, creditos: 9 },
  { categoria: 'idioma', cantidad: 1, creditos: 6 },
];

const fila = (filas, categoria) => filas.find((f) => f.categoria === categoria);

test('D22 electivas completas e idioma sin acreditar', () => {
  const estados = { 'ZZ-125': 'aprobado', 'ZZ-001': 'aprobado', 'IS-882': 'aprobado', 'IS-884': 'aprobado', 'IS-883': 'aprobado' };
  const filas = avanceGrado(cursos, estados, REQUISITOS, { ingles: false });
  assert.deepEqual(fila(filas, 'electivas'), {
    categoria: 'electivas', cantidad: 3, cantidadRequerida: 3, creditos: 9, creditosRequeridos: 9, completo: true,
  });
  assert.equal(fila(filas, 'idioma').creditos, 0);
  assert.equal(fila(filas, 'idioma').completo, false);
  assert.deepEqual(fila(filas, 'obligatorias'), {
    categoria: 'obligatorias', cantidad: 2, cantidadRequerida: 56, creditos: 126, creditosRequeridos: 202, completo: false,
  });
});

test('D23 inglés acreditado sin cursos', () => {
  const filas = avanceGrado(cursos, {}, REQUISITOS, { ingles: true });
  assert.deepEqual(fila(filas, 'idioma'), {
    categoria: 'idioma', cantidad: 1, cantidadRequerida: 1, creditos: 6, creditosRequeridos: 6, completo: true,
  });
});

test('las filas siguen el orden de los requisitos', () => {
  assert.deepEqual(avanceGrado(cursos, {}, REQUISITOS, { ingles: false }).map((f) => f.categoria), ['obligatorias', 'electivas', 'idioma']);
});

test('un electivo desaprobado no cuenta', () => {
  const filas = avanceGrado(cursos, { 'IS-882': 'desaprobado', 'IS-884': 'aprobado' }, REQUISITOS, { ingles: false });
  assert.equal(fila(filas, 'electivas').cantidad, 1);
  assert.equal(fila(filas, 'electivas').creditos, 3);
});

test('una categoría desconocida da 0 sin error', () => {
  const filas = avanceGrado(cursos, { 'IS-181': 'aprobado' }, [{ categoria: 'otra', cantidad: 2, creditos: 5 }], { ingles: true });
  assert.deepEqual(filas, [{ categoria: 'otra', cantidad: 0, cantidadRequerida: 2, creditos: 0, creditosRequeridos: 5, completo: false }]);
});
