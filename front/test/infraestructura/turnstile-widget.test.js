// Widget de Turnstile con el tema activo (modo oscuro), con un turnstile y un documento falsos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearWidgetTurnstile } from '../../public/js/infraestructura/turnstile-widget.js';

test('se pinta con el tema activo y se vuelve a pintar al cambiar de tema', async () => {
  const llamadas = [];
  let siguiente = 0;
  globalThis.turnstile = {
    render: (_c, opciones) => { llamadas.push(['render', opciones.theme, opciones.sitekey]); return `w${siguiente++}`; },
    remove: (id) => llamadas.push(['remove', id]),
    getResponse: (id) => `token-${id}`,
    reset: () => {},
  };
  const clases = new Set(['dark']);
  const oyentes = {};
  const documento = {
    documentElement: { classList: { contains: (c) => clases.has(c) } },
    addEventListener: (t, f) => { oyentes[t] = f; },
  };
  const contenedor = { dataset: { sitekey: 'clave-publica' }, replaceChildren() {}, classList: { remove() {} } };
  const widget = crearWidgetTurnstile(contenedor, { documento });
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(llamadas, [['render', 'dark', 'clave-publica']]);
  assert.equal(widget.token(), 'token-w0');
  clases.delete('dark');
  oyentes['tema-cambiado']();
  assert.deepEqual(llamadas.slice(1), [['remove', 'w0'], ['render', 'light', 'clave-publica']]);
  assert.equal(widget.token(), 'token-w1');
  delete globalThis.turnstile;
});
