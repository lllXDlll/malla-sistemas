// Textos de las barras de "Mi avance" (HU07).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoBarra } from '../public/js/ui/avance.js';

test('obligatorias sin avance: "0 de 56 cursos · 0 de 202 créditos" y 0 %', () => {
  const barra = textoBarra({ categoria: 'obligatorias', cantidad: 0, cantidadRequerida: 56, creditos: 0, creditosRequeridos: 202, completo: false });
  assert.equal(barra.texto, '0 de 56 cursos · 0 de 202 créditos');
  assert.equal(barra.porcentaje, 0);
  assert.equal(barra.completo, false);
  assert.equal(barra.etiqueta, '0%');
  assert.equal(barra.titulo, 'Obligatorias');
});

test('el porcentaje sale de los créditos y se redondea', () => {
  const barra = textoBarra({ categoria: 'obligatorias', cantidad: 12, cantidadRequerida: 56, creditos: 48, creditosRequeridos: 202, completo: false });
  assert.equal(barra.porcentaje, 24);
  assert.equal(barra.texto, '12 de 56 cursos · 48 de 202 créditos');
});

test('electivas completas: 100 % y "Completo"', () => {
  const barra = textoBarra({ categoria: 'electivas', cantidad: 3, cantidadRequerida: 3, creditos: 9, creditosRequeridos: 9, completo: true });
  assert.equal(barra.texto, '3 de 3 cursos · 9 de 9 créditos');
  assert.equal(barra.porcentaje, 100);
  assert.equal(barra.completo, true);
  assert.equal(barra.etiqueta, 'Completo');
});

test('idioma acreditado: "6 de 6 créditos", sin cursos', () => {
  const barra = textoBarra({ categoria: 'idioma', cantidad: 1, cantidadRequerida: 1, creditos: 6, creditosRequeridos: 6, completo: true });
  assert.equal(barra.texto, '6 de 6 créditos');
  assert.equal(barra.porcentaje, 100);
  assert.equal(barra.etiqueta, 'Completo');
  assert.equal(textoBarra({ categoria: 'idioma', cantidad: 0, cantidadRequerida: 1, creditos: 0, creditosRequeridos: 6, completo: false }).texto, '0 de 6 créditos');
});

test('el porcentaje no pasa de 100 aunque sobren créditos', () => {
  const barra = textoBarra({ categoria: 'electivas', cantidad: 4, cantidadRequerida: 3, creditos: 12, creditosRequeridos: 9, completo: true });
  assert.equal(barra.porcentaje, 100);
});

test('créditos requeridos en 0 no da NaN', () => {
  assert.equal(textoBarra({ categoria: 'electivas', cantidad: 0, cantidadRequerida: 0, creditos: 0, creditosRequeridos: 0, completo: true }).porcentaje, 100);
  assert.equal(textoBarra({ categoria: 'electivas', cantidad: 0, cantidadRequerida: 1, creditos: 0, creditosRequeridos: 0, completo: false }).porcentaje, 0);
});
