// Selector de tema (modo oscuro) con un DOM falso mínimo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolverTema, montarSelectorTema } from '../public/js/ui/tema.js';

function claseLista() {
  const s = new Set();
  return { s, add: (...c) => c.forEach((x) => s.add(x)), remove: (...c) => c.forEach((x) => s.delete(x)), contains: (c) => s.has(c), toggle: (c, si) => (si ? s.add(c) : s.delete(c)) };
}
function elemento() {
  const attrs = new Map();
  const oyentes = {};
  return {
    attrs, dataset: {}, classList: claseLista(), hijos: [], innerHTML: '', className: '',
    setAttribute: (k, v) => attrs.set(k, String(v)), getAttribute: (k) => attrs.get(k) ?? null,
    appendChild(h) { this.hijos.push(h); }, replaceChildren(...h) { this.hijos = h; },
    addEventListener: (t, f) => { (oyentes[t] ??= []).push(f); }, click() { (oyentes.click ?? []).forEach((f) => f()); },
  };
}
function documentoFalso() {
  const eventos = [];
  return { eventos, documentElement: elemento(), createElement: () => elemento(), dispatchEvent: (e) => eventos.push(e.detail.tema) };
}
function mediaFalsa(matches) {
  const oyentes = [];
  return { matches, addEventListener: (t, f) => oyentes.push(f), cambiar(m) { this.matches = m; oyentes.forEach((f) => f()); } };
}
function repoFalso(inicial = 'sistema') {
  let valor = inicial;
  return { guardados: [], leer: () => valor, guardar(v) { this.guardados.push(v); valor = v; } };
}
const montar = ({ pref = 'sistema', sistemaOscuro = false } = {}) => {
  const documento = documentoFalso();
  const media = mediaFalsa(sistemaOscuro);
  const repo = repoFalso(pref);
  const contenedor = elemento();
  const selector = montarSelectorTema(contenedor, { repo, documento, media });
  const grupo = contenedor.hijos[0];
  const boton = (v) => grupo.hijos.find((b) => b.dataset.tema === v);
  const oscuro = () => documento.documentElement.classList.contains('dark');
  const pulsados = () => grupo.hijos.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.tema);
  return { documento, media, repo, grupo, boton, oscuro, pulsados, selector };
};

test('resolverTema: las 6 combinaciones de preferencia y sistema', () => {
  assert.equal(resolverTema('claro', false), 'claro');
  assert.equal(resolverTema('claro', true), 'claro');
  assert.equal(resolverTema('oscuro', false), 'oscuro');
  assert.equal(resolverTema('oscuro', true), 'oscuro');
  assert.equal(resolverTema('sistema', false), 'claro');
  assert.equal(resolverTema('sistema', true), 'oscuro');
});

test('el selector es un grupo "Tema" con Claro, Oscuro y Sistema, cada uno con ícono y texto', () => {
  const { grupo } = montar();
  assert.equal(grupo.getAttribute('role'), 'group');
  assert.equal(grupo.getAttribute('aria-label'), 'Tema');
  assert.deepEqual(grupo.hijos.map((b) => b.getAttribute('aria-label')), ['Claro', 'Oscuro', 'Sistema']);
  for (const b of grupo.hijos) { assert.equal(b.type, 'button'); assert.match(b.innerHTML, /material-symbols-outlined[^>]*aria-hidden="true"/); }
});

test('sin preferencia marca Sistema y sigue al sistema operativo', () => {
  assert.equal(montar({ sistemaOscuro: true }).oscuro(), true);
  const m = montar({ sistemaOscuro: false });
  assert.equal(m.oscuro(), false);
  assert.deepEqual(m.pulsados(), ['sistema']);
});

test('elegir Oscuro aplica la clase, la guarda, actualiza aria-pressed y avisa', () => {
  const m = montar({ pref: 'sistema', sistemaOscuro: false });
  m.boton('oscuro').click();
  assert.equal(m.oscuro(), true);
  assert.deepEqual(m.repo.guardados, ['oscuro']);
  assert.deepEqual(m.pulsados(), ['oscuro']);
  assert.ok(m.boton('oscuro').classList.contains('text-light-primary'));
  assert.ok(!m.boton('sistema').classList.contains('text-light-primary'));
  assert.deepEqual(m.documento.eventos, ['oscuro']);
  m.boton('claro').click();
  assert.equal(m.oscuro(), false);
  assert.deepEqual(m.documento.eventos, ['oscuro', 'claro']);
});

test('con Sistema sigue el cambio de prefers-color-scheme; con una preferencia explícita lo ignora', () => {
  const m = montar({ pref: 'sistema', sistemaOscuro: false });
  m.media.cambiar(true);
  assert.equal(m.oscuro(), true);
  assert.deepEqual(m.documento.eventos, ['oscuro']);
  m.boton('claro').click();
  m.media.cambiar(false);
  m.media.cambiar(true);
  assert.equal(m.oscuro(), false);
});

test('una preferencia guardada se respeta al montar', () => {
  const m = montar({ pref: 'claro', sistemaOscuro: true });
  assert.equal(m.oscuro(), false);
  assert.deepEqual(m.pulsados(), ['claro']);
  assert.deepEqual(m.documento.eventos, []);
});
