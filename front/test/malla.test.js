import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparPorSemestre, escaparHtml, situacionVisual, textoBloqueadoPor, textoMinimoCreditos } from '../public/js/ui/malla.js';

const curso = (codigo, semestre, creditos) => ({ codigo, semestre, creditos, prerrequisitos: [] });

test('agrupa siempre en 10 semestres con número romano y serie', () => {
  const grupos = agruparPorSemestre([]);
  assert.equal(grupos.length, 10);
  assert.deepEqual(grupos.map((g) => g.romano), ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']);
  assert.deepEqual(grupos.map((g) => g.serie), [100, 100, 200, 200, 300, 300, 400, 400, 500, 500]);
  assert.ok(grupos.every((g) => g.cursos.length === 0 && g.creditos === 0));
});

test('reparte los cursos por semestre, conserva el orden y suma los créditos', () => {
  const grupos = agruparPorSemestre([
    curso('IS-181', 1, 3), curso('LE-181', 1, 3), curso('IS-182', 2, 4), curso('IS-888', 10, 3),
  ]);
  assert.deepEqual(grupos[0].cursos.map((c) => c.codigo), ['IS-181', 'LE-181']);
  assert.equal(grupos[0].creditos, 6);
  assert.equal(grupos[1].creditos, 4);
  assert.deepEqual(grupos[9].cursos.map((c) => c.codigo), ['IS-888']);
});

test('los créditos del semestre cuentan un solo electivo (P16: uno por semestre)', () => {
  const electivo = (codigo, creditos) => ({ ...curso(codigo, 8, creditos), electivo: true });
  const grupos = agruparPorSemestre([curso('IS-488', 8, 4), curso('IS-480', 8, 3), electivo('IS-882', 3), electivo('IS-884', 3)]);
  assert.equal(grupos[7].creditos, 10);
  assert.equal(grupos[7].cursos.length, 4);
  const conDistintos = agruparPorSemestre([curso('IS-488', 8, 4), electivo('XX-801', 2), electivo('XX-802', 3)]);
  assert.equal(conDistintos[7].creditos, 7, 'toma el electivo de más créditos');
});

test('ignora cursos con semestre fuera de 1 a 10', () => {
  const grupos = agruparPorSemestre([curso('XX-001', 0, 3), curso('XX-002', 11, 3)]);
  assert.equal(grupos.reduce((a, g) => a + g.cursos.length, 0), 0);
});

test('escaparHtml neutraliza caracteres especiales', () => {
  assert.equal(escaparHtml(`<b>"Tom" & 'Ana'</b>`), '&lt;b&gt;&quot;Tom&quot; &amp; &#39;Ana&#39;&lt;/b&gt;');
  assert.equal(escaparHtml(3), '3');
});

test('texto del mínimo de créditos', () => {
  assert.equal(textoMinimoCreditos(85), 'Mínimo 85 créditos aprobados');
  assert.equal(textoMinimoCreditos(0), 'Mínimo de créditos: no tiene');
});

// Sprint 2: textos de motivos (HU09) y del aviso al desmarcar (HU06).
import { textoAvisoDesmarcar, textoMotivo } from '../public/js/ui/malla.js';

test('textoMotivo de prerrequisito y de créditos', () => {
  assert.equal(textoMotivo({ tipo: 'prerrequisito', curso: 'IS-281' }), 'Falta IS-281');
  assert.equal(textoMotivo({ tipo: 'creditos', minimo: 63, faltan: 1 }), 'Faltan 1 créditos (mínimo 63)');
});

test('textoAvisoDesmarcar en singular', () => {
  assert.equal(textoAvisoDesmarcar(['IS-282']), 'Se desmarcará IS-282 porque deja de cumplir sus requisitos');
});

test('textoAvisoDesmarcar en plural, con "e" antes de un código que empieza por I', () => {
  assert.equal(textoAvisoDesmarcar(['IS-281', 'IS-282']), 'Se desmarcarán IS-281 e IS-282 porque dejan de cumplir sus requisitos');
  assert.equal(textoAvisoDesmarcar(['IS-380', 'IS-386', 'MA-281']), 'Se desmarcarán IS-380, IS-386 y MA-281 porque dejan de cumplir sus requisitos');
});

// HU21 y HU22: prioridad de estilos y textos de cada tarjeta (design D5).
const bloqueadoPorIS581 = { situacion: 'bloqueado', desaprobado: false, motivos: [{ tipo: 'prerrequisito', curso: 'IS-581' }] };

test('textoBloqueadoPor con uno y con dos cursos', () => {
  assert.equal(textoBloqueadoPor(['IS-482']), 'Bloqueado por IS-482');
  assert.equal(textoBloqueadoPor(['IS-481', 'IS-482']), 'Bloqueado por IS-481, IS-482');
});

test('un dependiente de un desaprobado muestra "Bloqueado por" en rojo y no sus motivos', () => {
  const visual = situacionVisual({ evaluacion: bloqueadoPorIS581, bloqueadoPor: ['IS-482'] });
  assert.equal(visual.estilo, 'rojo');
  assert.deepEqual(visual.lineas, [['lock', 'Bloqueado por IS-482']]);
});

test('se habilita, con "Alcanzaste N créditos" si se abrió por créditos', () => {
  const habilitado = { situacion: 'habilitado', desaprobado: false, motivos: [] };
  assert.deepEqual(situacionVisual({ evaluacion: habilitado, verde: 'habilita', origenVerde: 'IS-182' }).lineas, [['lock_open', 'Se habilita']]);
  const visual = situacionVisual({ evaluacion: habilitado, verde: 'habilita', origenVerde: 'IS-181', alcanzaste: 64 });
  assert.equal(visual.estilo, 'habilita');
  assert.deepEqual(visual.lineas, [['lock_open', 'Se habilita'], ['lock_open', 'Alcanzaste 64 créditos']]);
  assert.equal(visual.lector, 'Se habilita al aprobar IS-181.');
});

test('un aprobado se ve en verde fijo con "Aprobado", con o sin verde pasajero', () => {
  const aprobado = { situacion: 'aprobado', desaprobado: false, motivos: [] };
  assert.deepEqual(situacionVisual({ evaluacion: aprobado }), { estilo: 'aprobado', lineas: [['check_circle', 'Aprobado']], lector: '' });
  assert.equal(situacionVisual({ evaluacion: aprobado, verde: 'habilita' }).estilo, 'aprobado');
});

test('un curso bloqueado fuera de seHabilitan no se pinta: conserva sus motivos', () => {
  const visual = situacionVisual({ evaluacion: { situacion: 'bloqueado', desaprobado: false, motivos: [{ tipo: 'prerrequisito', curso: 'IS-281' }] }, verde: null, origenVerde: 'IS-182' });
  assert.equal(visual.estilo, 'bloqueado');
  assert.deepEqual(visual.lineas, [['lock', 'Falta IS-281']]);
});

test('prioridad: simulación sobre aprobado, aprobado sobre rojo real, rojo sobre verde, verde sobre desaprobado', () => {
  const aprobado = { situacion: 'aprobado', desaprobado: false, motivos: [] };
  assert.equal(situacionVisual({ evaluacion: aprobado, simuladoPor: 'IS-482' }).estilo, 'rojo');
  assert.equal(situacionVisual({ evaluacion: aprobado, bloqueadoPor: ['IS-482'] }).estilo, 'aprobado');
  assert.equal(situacionVisual({ evaluacion: bloqueadoPorIS581, bloqueadoPor: ['IS-482'], verde: 'habilita' }).estilo, 'rojo');
  const desaprobado = { situacion: 'habilitado', desaprobado: true, motivos: [] };
  assert.equal(situacionVisual({ evaluacion: desaprobado, verde: 'habilita' }).estilo, 'habilita');
  assert.equal(situacionVisual({ evaluacion: desaprobado }).estilo, 'desaprobado');
});

test('sin consecuencias: bloqueado con motivos y normal sin líneas', () => {
  assert.deepEqual(situacionVisual({ evaluacion: bloqueadoPorIS581 }), { estilo: 'bloqueado', lineas: [['lock', 'Falta IS-581']], lector: '' });
  assert.deepEqual(situacionVisual({ evaluacion: { situacion: 'habilitado', desaprobado: false, motivos: [] } }), { estilo: 'normal', lineas: [], lector: '' });
});

test('la simulación muestra "Bloqueado por" con el aviso de simulación para el lector', () => {
  const visual = situacionVisual({ evaluacion: bloqueadoPorIS581, simuladoPor: 'IS-482' });
  assert.deepEqual(visual.lineas, [['lock', 'Bloqueado por IS-482']]);
  assert.equal(visual.lector, 'Simulación: Bloqueado por IS-482.');
});

test('situacionVisual: un electivo opcional muestra "Opcional" sin cambiar el estilo', () => {
  const opcional = { codigo: 'IS-885', situacion: 'habilitado', desaprobado: false, opcional: true, motivos: [] };
  const visual = situacionVisual({ evaluacion: opcional });
  assert.equal(visual.estilo, 'normal');
  assert.deepEqual(visual.lineas, [['info', 'Opcional']]);
});

test('situacionVisual: sin la marca opcional no aparece "Opcional"', () => {
  const electivo = { codigo: 'IS-885', situacion: 'habilitado', desaprobado: false, opcional: false, motivos: [] };
  assert.deepEqual(situacionVisual({ evaluacion: electivo }).lineas, []);
});

import { textoResultadoBusqueda } from '../public/js/ui/malla.js';

test('textoResultadoBusqueda: vacío sin búsqueda, singular y plural', () => {
  assert.equal(textoResultadoBusqueda(null, 62), '');
  assert.equal(textoResultadoBusqueda(1, 62), 'Se muestra 1 de 62 cursos');
  assert.equal(textoResultadoBusqueda(2, 62), 'Se muestran 2 de 62 cursos');
  assert.equal(textoResultadoBusqueda(0, 62), 'Se muestran 0 de 62 cursos');
});
