// Barra superior estable: lo que la barra necesita para pintar en su forma final desde el primer cuadro
// viene escrito en el HTML de cada página y en css/tema.css (no lo crea el JavaScript).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const leer = (ruta) => fs.readFileSync(new URL(`../public/${ruta}`, import.meta.url), 'utf8');
const PAGINAS = ['index.html', 'planificador.html', 'avance.html', 'acceso.html'];
const CON_SESION = ['index.html', 'planificador.html', 'avance.html'];
const css = leer('css/tema.css');

// Contenido de <div data-selector-tema> ... </div> (el selector no tiene divs anidados salvo el grupo).
function selectorTema(html) {
  const inicio = html.indexOf('<div data-selector-tema');
  assert.ok(inicio >= 0, 'falta [data-selector-tema]');
  const fin = html.indexOf('</div>\n', html.indexOf('</div>', inicio) + 6);
  return html.slice(inicio, fin);
}

for (const pagina of PAGINAS) {
  test(`${pagina}: el selector de tema viene escrito con sus 3 opciones`, () => {
    const selector = selectorTema(leer(pagina));
    assert.match(selector, /role="group"/);
    assert.match(selector, /aria-label="Tema"/);
    const botones = [...selector.matchAll(/<button\b[^>]*data-tema="(\w+)"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.deepEqual(botones.map((b) => b[1]), ['claro', 'oscuro', 'sistema']);
    const textos = { claro: 'Claro', oscuro: 'Oscuro', sistema: 'Sistema' };
    const iconos = { claro: 'light_mode', oscuro: 'dark_mode', sistema: 'contrast' };
    for (const [etiqueta, valor, contenido] of botones) {
      assert.match(etiqueta, /type="button"/, valor);
      assert.match(etiqueta, new RegExp(`aria-label="${textos[valor]}"`), valor);
      assert.match(etiqueta, /aria-pressed="(true|false)"/, valor);
      assert.match(contenido, new RegExp(`material-symbols-outlined[^>]*>${iconos[valor]}<`), valor);
      assert.match(contenido, new RegExp(`>${textos[valor]}</span>`), valor);
    }
  });

  test(`${pagina}: <head> carga pintado-inicial.js antes del CDN de Tailwind`, () => {
    const html = leer(pagina);
    const script = html.indexOf('<script src="/js/infraestructura/pintado-inicial.js"></script>');
    const tailwind = html.indexOf('cdn.tailwindcss.com');
    assert.ok(script > 0 && tailwind > 0 && script < tailwind);
    assert.ok(script < html.indexOf('</head>'));
    assert.doesNotMatch(html, /tema-inicial\.js/);
  });
}

for (const pagina of CON_SESION) {
  test(`${pagina}: los bloques de sesión existen y empiezan ocultos (el CSS muestra el recordado)`, () => {
    const html = leer(pagina);
    assert.match(html, /<a href="acceso\.html" data-sesion-invitado hidden class="inline-flex/);
    assert.match(html, /<div data-sesion-usuario hidden class="inline-flex/);
    assert.match(html, /<span data-sesion-nombre [^>]*><\/span>/);
  });
}

test('tema.css marca la opción activa de las 3 preferencias solo con tokens del tema', () => {
  for (const valor of ['claro', 'oscuro', 'sistema']) {
    assert.ok(css.includes(`html[data-tema-pref="${valor}"] [data-selector-tema] [data-tema="${valor}"]`), valor);
  }
  const regla = css.slice(css.indexOf('html[data-tema-pref="claro"]'));
  const cuerpo = regla.slice(regla.indexOf('{') + 1, regla.indexOf('}'));
  assert.doesNotMatch(cuerpo, /#[0-9a-f]{3,8}\b/i);
  for (const [, token] of cuerpo.matchAll(/var\(--c-([\w-]+)\)/g)) {
    assert.ok(css.includes(`--c-${token}:`), token);
  }
});

test('tema.css muestra la sesión recordada, el nombre recordado y reserva el canal de desplazamiento', () => {
  assert.ok(css.includes('html[data-sesion="invitado"] [data-sesion-invitado][hidden]'));
  assert.ok(css.includes('html[data-sesion="usuario"] [data-sesion-usuario][hidden]'));
  assert.match(css, /\[data-sesion-nombre\]:empty::before \{ content: var\(--sesion-nombre, ""\); \}/);
  assert.match(css, /html \{ scrollbar-gutter: stable; \}/);
});
