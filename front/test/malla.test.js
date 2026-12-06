import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparPorSemestre, escaparHtml, textoMinimoCreditos } from '../public/js/ui/malla.js';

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
