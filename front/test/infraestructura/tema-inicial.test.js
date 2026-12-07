// Script clásico que aplica la clase dark en <html> antes del primer pintado, en un contexto aislado.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const codigo = fs.readFileSync(new URL('../../public/js/infraestructura/tema-inicial.js', import.meta.url), 'utf8');

function ejecutar({ guardada = null, sistemaOscuro = false, almacenRoto = false, conDark = false } = {}) {
  const clases = new Set(conDark ? ['dark'] : []);
  const contexto = {
    localStorage: { getItem: (c) => { if (almacenRoto) throw new Error('SecurityError'); return c === 'malla-sistemas:tema' ? guardada : null; } },
    matchMedia: (q) => ({ matches: q === '(prefers-color-scheme: dark)' && sistemaOscuro }),
    document: { documentElement: { classList: { toggle: (c, si) => (si ? clases.add(c) : clases.delete(c)) } } },
  };
  contexto.globalThis = contexto;
  vm.runInNewContext(codigo, contexto);
  return clases.has('dark');
}

test('oscuro siempre, claro nunca, sistema según prefers-color-scheme', () => {
  for (const sistemaOscuro of [false, true]) {
    assert.equal(ejecutar({ guardada: 'oscuro', sistemaOscuro }), true);
    assert.equal(ejecutar({ guardada: 'claro', sistemaOscuro, conDark: true }), false);
    assert.equal(ejecutar({ guardada: 'sistema', sistemaOscuro }), sistemaOscuro);
    assert.equal(ejecutar({ guardada: null, sistemaOscuro }), sistemaOscuro);
    assert.equal(ejecutar({ guardada: 'azul', sistemaOscuro }), sistemaOscuro);
  }
});

test('con el almacenamiento bloqueado usa sistema sin lanzar error', () => {
  assert.equal(ejecutar({ almacenRoto: true, sistemaOscuro: true }), true);
  assert.equal(ejecutar({ almacenRoto: true, sistemaOscuro: false }), false);
});
