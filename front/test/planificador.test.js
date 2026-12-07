// Textos y tarjetas del planificador (HU10, HU11, HU12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarjetaPlanificador, textoMensajeCarga } from '../public/js/ui/planificador.js';
import { CURSOS_REALES as cursos } from './dominio/catalogo-real.js';

const curso = (codigo) => cursos.find((c) => c.codigo === codigo);

test('textoMensajeCarga: excede el máximo con y sin invicto', () => {
  assert.equal(textoMensajeCarga({ tipo: 'excede_maximo', total: 23, maximo: 22 }), 'Excede el máximo de 22');
  assert.equal(textoMensajeCarga({ tipo: 'excede_maximo', total: 27, maximo: 26 }), 'Excede el máximo de 26');
});

test('textoMensajeCarga: mínimo, no habilitado y electivo', () => {
  assert.equal(textoMensajeCarga({ tipo: 'bajo_minimo', total: 11, minimo: 12 }), 'Por debajo del mínimo de 12 créditos');
  assert.equal(textoMensajeCarga({ tipo: 'no_habilitado', curso: 'IS-282' }), 'IS-282 no está habilitado');
  assert.equal(textoMensajeCarga({ tipo: 'mas_de_un_electivo', cursos: ['IS-882', 'IS-884'] }), 'Solo puedes llevar un electivo por semestre');
});

test('tarjetaPlanificador: en la carga, IS-482 muestra "No exonerable" y el botón Quitar', () => {
  const html = tarjetaPlanificador(curso('IS-482'), { accion: 'quitar' });
  assert.match(html, /No exonerable/);
  assert.match(html, /data-accion="quitar"/);
  assert.match(html, /aria-label="Quitar IS-482 Seminario de tesis I"/);
});

test('tarjetaPlanificador: en la lista no se marca "No exonerable" y sí "Opcional" cuando corresponde', () => {
  const lista = tarjetaPlanificador(curso('IS-482'), { accion: 'agregar' });
  assert.doesNotMatch(lista, /No exonerable/);
  assert.match(tarjetaPlanificador(curso('IS-885'), { accion: 'agregar', opcional: true }), /Opcional/);
  assert.doesNotMatch(tarjetaPlanificador(curso('IS-885'), { accion: 'agregar', opcional: false }), /Opcional/);
});

test('tarjetaPlanificador: muestra código, créditos y nombre escapado', () => {
  const html = tarjetaPlanificador({ ...curso('MA-181'), nombre: 'A <b> & "c"' }, { accion: 'agregar' });
  assert.match(html, /MA-181/);
  assert.match(html, /5 cr/);
  assert.match(html, /A &lt;b&gt; &amp; &quot;c&quot;/);
});
