// Líneas de prerrequisitos (HU03): geometría pura y aristas desde los datos de la API.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aristasDe, calcularRuta, estiloArista, extremosVisibles } from '../public/js/ui/lineas-svg.js';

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

// HU21 y HU22: estilo de cada arista según las consecuencias a la vista.
const VERDES_IS182 = {
  seHabilitan: ['IS-281'],
  aristas: [{ desde: 'IS-182', hacia: 'IS-281' }, { desde: 'IS-281', hacia: 'IS-282' }],
};
const ROJAS_IS482 = [{ desde: 'IS-482', hacia: 'IS-581' }, { desde: 'IS-581', hacia: 'IS-582' }];

test('estiloArista: hacia un curso que se habilita es habilita; el camino abierto no se pinta', () => {
  assert.equal(estiloArista({ desde: 'IS-182', hacia: 'IS-281' }, { verdes: VERDES_IS182 }), 'habilita');
  assert.equal(estiloArista({ desde: 'IS-281', hacia: 'IS-282' }, { verdes: VERDES_IS182 }), 'normal');
  assert.equal(estiloArista({ desde: 'MA-181', hacia: 'MA-281' }, { verdes: VERDES_IS182 }), 'normal');
});

test('estiloArista: toda arista que sale de un aprobado es aprobada, aunque llegue a un bloqueado', () => {
  const consecuencias = { aprobados: ['IS-182'] };
  assert.equal(estiloArista({ desde: 'IS-182', hacia: 'IS-281' }, consecuencias), 'aprobada');
  assert.equal(estiloArista({ desde: 'IS-182', hacia: 'IS-389' }, consecuencias), 'aprobada');
  assert.equal(estiloArista({ desde: 'IS-281', hacia: 'IS-282' }, consecuencias), 'normal');
});

test('estiloArista: prioridad rojo, habilita, aprobada, cadena', () => {
  const arista = { desde: 'IS-182', hacia: 'IS-281' };
  assert.equal(estiloArista(arista, { rojas: [arista], aprobados: ['IS-182'] }), 'bloqueo');
  assert.equal(estiloArista(arista, { verdes: VERDES_IS182, aprobados: ['IS-182'] }), 'habilita');
  assert.equal(estiloArista(arista, { aprobados: ['IS-182'] }, new Set(['IS-182', 'IS-281'])), 'aprobada');
});

// Con un curso seleccionado, la cadena decide primero: fuera de ella toda arista se atenúa.
test('estiloArista: con selección, una arista fuera de la cadena es atenuado aunque sea roja, habilita o aprobada', () => {
  const arista = { desde: 'IS-182', hacia: 'IS-281' };
  const otraCadena = new Set(['MA-181', 'MA-281']);
  assert.equal(estiloArista(arista, { aprobados: ['IS-182'] }, otraCadena), 'atenuado');
  assert.equal(estiloArista(arista, { rojas: [arista] }, otraCadena), 'atenuado');
  assert.equal(estiloArista(arista, { verdes: VERDES_IS182 }, otraCadena), 'atenuado');
  // Un solo extremo en la cadena no basta.
  assert.equal(estiloArista(arista, { aprobados: ['IS-182'] }, new Set(['IS-182'])), 'atenuado');
});

test('estiloArista: con selección, una arista de la cadena conserva su color de consecuencias', () => {
  const cadena = new Set(['IS-482', 'IS-581', 'IS-582']);
  assert.equal(estiloArista({ desde: 'IS-482', hacia: 'IS-581' }, { aprobados: ['IS-482'] }, cadena), 'aprobada');
  assert.equal(estiloArista({ desde: 'IS-581', hacia: 'IS-582' }, { rojas: ROJAS_IS482 }, cadena), 'bloqueo');
  assert.equal(estiloArista({ desde: 'IS-581', hacia: 'IS-582' }, {}, cadena), 'cadena');
});

test('estiloArista: al seleccionar un electivo sin prerrequisitos ninguna arista queda resaltada', () => {
  const cadena = new Set(['IS-882']);
  const consecuencias = { aprobados: ['IS-182', 'MA-181'], rojas: ROJAS_IS482 };
  for (const arista of [{ desde: 'IS-182', hacia: 'IS-281' }, { desde: 'MA-181', hacia: 'MA-281' }, ...ROJAS_IS482]) {
    assert.equal(estiloArista(arista, consecuencias, cadena), 'atenuado');
  }
});

test('estiloArista: una arista roja es bloqueo', () => {
  assert.equal(estiloArista({ desde: 'IS-581', hacia: 'IS-582' }, { rojas: ROJAS_IS482 }), 'bloqueo');
});

test('estiloArista: el rojo gana sobre el verde y el verde sobre la cadena', () => {
  const arista = { desde: 'IS-182', hacia: 'IS-281' };
  assert.equal(estiloArista(arista, { verdes: VERDES_IS182, rojas: [arista] }, new Set(['IS-182', 'IS-281'])), 'bloqueo');
  assert.equal(estiloArista(arista, { verdes: VERDES_IS182 }, new Set(['IS-182', 'IS-281'])), 'habilita');
});

test('estiloArista: sin consecuencias sigue la cadena del curso seleccionado', () => {
  assert.equal(estiloArista({ desde: 'IS-182', hacia: 'IS-281' }, {}, new Set(['IS-182', 'IS-281'])), 'cadena');
  assert.equal(estiloArista({ desde: 'MA-181', hacia: 'MA-281' }, {}, new Set(['IS-182', 'IS-281'])), 'atenuado');
  assert.equal(estiloArista({ desde: 'MA-181', hacia: 'MA-281' }), 'normal');
});

test('extremosVisibles: solo se dibuja una arista con sus dos tarjetas presentes y visibles (HU04)', () => {
  const visible = { hidden: false };
  const oculta = { hidden: true };
  assert.equal(extremosVisibles(visible, visible), true);
  assert.equal(extremosVisibles(visible, oculta), false);
  assert.equal(extremosVisibles(oculta, visible), false);
  assert.equal(extremosVisibles(null, visible), false);
  assert.equal(extremosVisibles(visible, undefined), false);
});
