// Líneas de prerrequisitos (HU03): geometría pura y aristas desde los datos de la API.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aristasDe, calcularRuta } from '../public/js/ui/lineas-svg.js';

const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });

test('calcularRuta va del borde derecho del prerrequisito al borde izquierdo del curso, relativo al contenedor', () => {
  const contenedor = rect(100, 50, 2000, 1000);
  const origen = rect(110, 60, 180, 100);   // centro vertical en 110 → 60 relativo
  const destino = rect(510, 260, 180, 100); // centro vertical en 310 → 260 relativo
  assert.equal(calcularRuta(origen, destino, contenedor), 'M 190 60 C 300 60, 300 260, 410 260');
});

test('calcularRuta usa una curva mínima de 40 px aunque las tarjetas estén cerca', () => {
  const contenedor = rect(0, 0, 500, 500);
  assert.equal(calcularRuta(rect(0, 0, 100, 20), rect(120, 0, 100, 20), contenedor), 'M 100 10 C 140 10, 80 10, 120 10');
});

test('aristasDe sale de los prerrequisitos de cada curso', () => {
  const cursos = [
    { codigo: 'IS-181', prerrequisitos: [] },
    { codigo: 'IS-283', prerrequisitos: ['IS-181'] },
    { codigo: 'IS-381', prerrequisitos: ['IS-181', 'IS-283'] },
  ];
  assert.deepEqual(aristasDe(cursos), [
    { desde: 'IS-181', hacia: 'IS-283' },
    { desde: 'IS-181', hacia: 'IS-381' },
    { desde: 'IS-283', hacia: 'IS-381' },
  ]);
});
