// Script clásico que prepara <html> antes del primer pintado: tema (clase dark y data-tema-pref) y sesión
// recordada (data-sesion y --sesion-nombre). Se ejecuta en un contexto aislado.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const codigo = fs.readFileSync(new URL('../../public/js/infraestructura/pintado-inicial.js', import.meta.url), 'utf8');

function ejecutar({ guardada = null, sesion = null, sistemaOscuro = false, almacenRoto = false, conDark = false } = {}) {
  const clases = new Set(conDark ? ['dark'] : []);
  const estilo = new Map();
  const html = {
    dataset: {},
    classList: { toggle: (c, si) => (si ? clases.add(c) : clases.delete(c)) },
    style: { setProperty: (k, v) => estilo.set(k, v), removeProperty: (k) => estilo.delete(k) },
  };
  const valores = { 'malla-sistemas:tema': guardada, 'malla-sistemas:sesion': sesion };
  const contexto = {
    localStorage: { getItem: (c) => { if (almacenRoto) throw new Error('SecurityError'); return valores[c] ?? null; } },
    matchMedia: (q) => ({ matches: q === '(prefers-color-scheme: dark)' && sistemaOscuro }),
    document: { documentElement: html },
  };
  contexto.globalThis = contexto;
  vm.runInNewContext(codigo, contexto);
  return { dark: clases.has('dark'), pref: html.dataset.temaPref, sesion: html.dataset.sesion, nombre: estilo.get('--sesion-nombre') };
}

test('tema: oscuro siempre, claro nunca, sistema según prefers-color-scheme', () => {
  for (const sistemaOscuro of [false, true]) {
    assert.equal(ejecutar({ guardada: 'oscuro', sistemaOscuro }).dark, true);
    assert.equal(ejecutar({ guardada: 'claro', sistemaOscuro, conDark: true }).dark, false);
    assert.equal(ejecutar({ guardada: 'sistema', sistemaOscuro }).dark, sistemaOscuro);
    assert.equal(ejecutar({ guardada: null, sistemaOscuro }).dark, sistemaOscuro);
    assert.equal(ejecutar({ guardada: 'azul', sistemaOscuro }).dark, sistemaOscuro);
  }
});

test('tema: data-tema-pref lleva la preferencia, "sistema" si no hay una válida', () => {
  assert.equal(ejecutar({ guardada: 'oscuro' }).pref, 'oscuro');
  assert.equal(ejecutar({ guardada: 'claro' }).pref, 'claro');
  assert.equal(ejecutar({ guardada: 'sistema' }).pref, 'sistema');
  assert.equal(ejecutar({ guardada: null }).pref, 'sistema');
  assert.equal(ejecutar({ guardada: 'azul' }).pref, 'sistema');
});

test('sesión: sin estado recordado es invitado y no pone nombre', () => {
  const r = ejecutar();
  assert.equal(r.sesion, 'invitado');
  assert.equal(r.nombre, undefined);
});

test('sesión: con nombre recordado marca usuario y pone el nombre como cadena CSS', () => {
  const r = ejecutar({ sesion: '{"nombre":"Ana Pérez"}' });
  assert.equal(r.sesion, 'usuario');
  assert.equal(r.nombre, '"Ana Pérez"');
});

test('sesión: el nombre se escapa (comillas, barra invertida y saltos de línea)', () => {
  // Nombre: A "B" \ C<salto>D<retorno+salto>E  →  cadena CSS: "A \"B\" \\ C D E"
  const nombre = 'A "B" ' + String.fromCharCode(92) + ' C\nD\r\nE';
  const esperado = '"A ' + String.fromCharCode(92) + '"B' + String.fromCharCode(92) + '" ' + String.fromCharCode(92, 92) + ' C D E"';
  assert.equal(ejecutar({ sesion: JSON.stringify({ nombre }) }).nombre, esperado);
});

test('sesión: un valor inválido se trata como invitado', () => {
  for (const sesion of ['no-json', '{}', '{"nombre":""}', '{"nombre":7}', 'null']) {
    const r = ejecutar({ sesion });
    assert.equal(r.sesion, 'invitado', sesion);
    assert.equal(r.nombre, undefined, sesion);
  }
});

test('con el almacenamiento bloqueado usa sistema e invitado sin lanzar error', () => {
  assert.deepEqual(ejecutar({ almacenRoto: true, sistemaOscuro: true }), { dark: true, pref: 'sistema', sesion: 'invitado', nombre: undefined });
  assert.equal(ejecutar({ almacenRoto: true, sistemaOscuro: false }).dark, false);
});
