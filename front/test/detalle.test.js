// Panel de detalle colapsable: estado colapsado, foco y accesibilidad (ui/detalle.js), con un documento falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPanelDetalle } from '../public/js/ui/detalle.js';

function documentoFalso() {
  const doc = { activeElement: null };
  const elemento = (hidden = false) => {
    const clases = new Set();
    const atributos = {};
    const manejadores = {};
    return {
      hidden,
      inert: false,
      innerHTML: '',
      textContent: '',
      isConnected: true,
      classList: {
        add: (...c) => c.forEach((x) => clases.add(x)),
        remove: (...c) => c.forEach((x) => clases.delete(x)),
        toggle: (c, forzar) => ((forzar ?? !clases.has(c)) ? clases.add(c) : clases.delete(c)),
        contains: (c) => clases.has(c),
      },
      setAttribute: (k, v) => { atributos[k] = String(v); },
      getAttribute: (k) => atributos[k] ?? null,
      addEventListener: (tipo, f) => { (manejadores[tipo] ??= []).push(f); },
      disparar: (tipo, evento = {}) => manejadores[tipo]?.forEach((f) => f(evento)),
      focus() { doc.activeElement = this; },
    };
  };
  const nodos = {
    'panel-detalle': elemento(true),
    'panel-fondo': elemento(true),
    'panel-detalle-cuerpo': elemento(),
    'panel-pestana': elemento(true),
  };
  const sueltos = {
    '[data-colapsar-panel]': elemento(),
    '[data-pestana-codigo]': elemento(),
    '[data-simular]': elemento(),
  };
  const cerrar = [elemento(), elemento()];
  const manejadores = {};
  Object.assign(doc, {
    nodos, sueltos, cerrar,
    getElementById: (id) => nodos[id],
    querySelector: (s) => sueltos[s] ?? null,
    querySelectorAll: (s) => (s === '[data-cerrar-panel]' ? cerrar : []),
    addEventListener: (tipo, f) => { (manejadores[tipo] ??= []).push(f); },
    tecla: (key) => manejadores.keydown?.forEach((f) => f({ key })),
    tarjeta: () => elemento(),
  });
  return doc;
}

const curso = (codigo) => ({
  curso: { codigo, nombre: 'Curso', creditos: 3, ht: 2, hp: 0, hl: 2, tipo: 'especifico', electivo: false, noExonerable: false, prerrequisitos: [], creditosMinimos: 0 },
  desbloquea: [],
});
const catalogo = { obtenerCurso: async (codigo) => curso(codigo) };

async function panelAbierto(codigo = 'IS-581') {
  const documento = documentoFalso();
  const cierres = [];
  const panel = crearPanelDetalle({ documento, catalogo, alCerrar: () => cierres.push(1) });
  const tarjeta = documento.tarjeta();
  await panel.abrir(codigo, tarjeta);
  return { documento, panel, tarjeta, cierres };
}

const estaColapsado = (d) => d.nodos['panel-detalle'].classList.contains('translate-x-full') && d.nodos['panel-detalle'].inert === true;

test('colapsar: el panel sale de la pantalla, sin fondo, con la pestaña y el foco en ella', async () => {
  const { documento: d } = await panelAbierto();
  d.sueltos['[data-colapsar-panel]'].disparar('click');
  assert.equal(estaColapsado(d), true);
  assert.equal(d.nodos['panel-detalle'].hidden, false);
  assert.equal(d.nodos['panel-fondo'].hidden, true);
  assert.equal(d.nodos['panel-pestana'].hidden, false);
  assert.equal(d.sueltos['[data-pestana-codigo]'].textContent, 'IS-581');
  assert.equal(d.nodos['panel-pestana'].getAttribute('aria-label'), 'Expandir el detalle de IS-581');
  assert.equal(d.nodos['panel-pestana'].getAttribute('aria-expanded'), 'false');
  assert.equal(d.sueltos['[data-colapsar-panel]'].getAttribute('aria-expanded'), 'false');
  assert.equal(d.activeElement, d.nodos['panel-pestana']);
});

test('expandir: el panel vuelve con el fondo y el foco en "Colapsar panel"', async () => {
  const { documento: d } = await panelAbierto();
  d.sueltos['[data-colapsar-panel]'].disparar('click');
  d.nodos['panel-pestana'].disparar('click');
  assert.equal(estaColapsado(d), false);
  assert.equal(d.nodos['panel-detalle'].inert, false);
  assert.equal(d.nodos['panel-fondo'].hidden, false);
  assert.equal(d.nodos['panel-pestana'].hidden, true);
  assert.equal(d.sueltos['[data-colapsar-panel]'].getAttribute('aria-expanded'), 'true');
  assert.equal(d.activeElement, d.sueltos['[data-colapsar-panel]']);
});

test('abrir otro curso con el panel colapsado no lo expande ni mueve el foco', async () => {
  const { documento: d, panel } = await panelAbierto();
  panel.colapsar();
  const otra = d.tarjeta();
  otra.focus(); // El clic en la tarjeta deja el foco en ella.
  await panel.abrir('IS-281', otra);
  assert.equal(estaColapsado(d), true);
  assert.equal(d.nodos['panel-fondo'].hidden, true);
  assert.equal(d.sueltos['[data-pestana-codigo]'].textContent, 'IS-281');
  assert.equal(d.nodos['panel-pestana'].getAttribute('aria-label'), 'Expandir el detalle de IS-281');
  assert.equal(d.activeElement, otra);
  assert.match(d.nodos['panel-detalle-cuerpo'].innerHTML, /IS-281/);
});

test('cerrar con el panel colapsado quita la pestaña, avisa y el próximo abrir es expandido', async () => {
  const { documento: d, panel, tarjeta, cierres } = await panelAbierto();
  panel.colapsar();
  d.cerrar[1].disparar('click');
  assert.equal(d.nodos['panel-detalle'].hidden, true);
  assert.equal(d.nodos['panel-pestana'].hidden, true);
  assert.equal(cierres.length, 1);
  assert.equal(d.activeElement, tarjeta);
  await panel.abrir('IS-182', d.tarjeta());
  assert.equal(estaColapsado(d), false);
  assert.equal(d.nodos['panel-fondo'].hidden, false);
  assert.equal(d.activeElement, d.cerrar[0]);
});

test('Esc cierra también el panel colapsado y devuelve el foco a la última tarjeta', async () => {
  const { documento: d, panel, cierres } = await panelAbierto();
  panel.colapsar();
  const otra = d.tarjeta();
  await panel.abrir('IS-281', otra);
  d.tecla('Escape');
  assert.equal(d.nodos['panel-detalle'].hidden, true);
  assert.equal(d.nodos['panel-pestana'].hidden, true);
  assert.equal(cierres.length, 1);
  assert.equal(d.activeElement, otra);
});
