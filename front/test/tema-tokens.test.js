// Modo oscuro: cada color semántico de tailwind-config.js tiene su variable en css/tema.css para ambos temas,
// y los pares de texto y fondo que usan las páginas cumplen contraste WCAG AA en claro y en oscuro.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../public/js/tailwind-config.js';
import { ESTILO } from '../public/js/ui/lineas-svg.js';

const css = fs.readFileSync(new URL('../public/css/tema.css', import.meta.url), 'utf8');
const bloque = (selector) => {
  const inicio = css.indexOf(`${selector} {`);
  const cuerpo = css.slice(inicio, css.indexOf('}', inicio));
  return Object.fromEntries([...cuerpo.matchAll(/--([a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};
const TEMAS = { claro: bloque(':root'), oscuro: bloque('html.dark') };
const colores = globalThis.tailwind.config.theme.extend.colors;

test('cada color semántico lee una variable definida en ambos temas', () => {
  const semanticos = Object.entries(colores).filter(([n]) => !n.startsWith('dark-') && !n.startsWith('arrow-'));
  assert.ok(semanticos.length > 60);
  for (const [nombre, valor] of semanticos) {
    assert.equal(valor, `rgb(var(--c-${nombre}) / <alpha-value>)`, nombre);
    for (const [tema, vars] of Object.entries(TEMAS)) assert.match(vars[`c-${nombre}`] ?? '', /^\d{1,3} \d{1,3} \d{1,3}$/, `${nombre} en ${tema}`);
  }
});

test('las líneas de la malla usan variables definidas en ambos temas', () => {
  for (const [nombre, { stroke }] of Object.entries(ESTILO)) {
    const variable = stroke.match(/^var\(--([a-z-]+)\)$/)?.[1];
    assert.ok(variable, nombre);
    for (const vars of Object.values(TEMAS)) assert.match(vars[variable] ?? '', /^#[0-9A-F]{6}$/, `${nombre}: ${variable}`);
  }
});

const canales = (v) => (v.startsWith('#') ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : v.split(' ').map(Number));
const luminancia = (v) => {
  const [r, g, b] = canales(v).map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contraste = (a, b) => { const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const SUPERFICIES = ['light-surface', 'light-surface-container-lowest', 'light-surface-container-low', 'light-surface-container'];
const ESTADOS = ['available', 'open-path', 'blocked', 'retake', 'locked'];
const TIPOS = ['general', 'especifico', 'especialidad'];
// [texto, fondo, mínimo]: 4.5 para texto normal; 3 para íconos, bordes de estado y componentes.
const PARES = [
  ...SUPERFICIES.flatMap((s) => [['light-on-surface', s, 4.5], ['light-on-surface-variant', s, 4.5], ['light-primary', s, 4.5]]),
  ['light-on-primary', 'light-primary', 4.5],
  ['light-on-primary', 'light-primary-container', 4.5],
  ...ESTADOS.flatMap((e) => [
    [`on-status-${e}-bg`, `status-${e}-bg`, 4.5],
    [`on-status-${e}`, `status-${e}`, 4.5],
    ['light-on-surface', `status-${e}-bg`, 4.5],
    [`status-${e}`, 'light-surface-container-lowest', 3],
  ]),
  ...['available', 'open-path', 'blocked', 'retake'].map((e) => [`status-${e}`, `status-${e}-bg`, 3]),
  ...['available', 'open-path', 'blocked', 'retake'].map((e) => [`status-${e}`, 'light-surface-container-low', 3]),
  ...TIPOS.flatMap((t) => [
    [`on-type-${t}-bg`, `type-${t}-bg`, 4.5],
    [`on-type-${t}`, `type-${t}`, 4.5],
    [`type-${t}`, 'light-surface-container-lowest', 3],
  ]),
];

for (const [tema, vars] of Object.entries(TEMAS)) {
  test(`contraste AA de los pares de texto y fondo (tema ${tema})`, () => {
    const fallas = PARES.map(([t, f, min]) => [t, f, min, contraste(vars[`c-${t}`], vars[`c-${f}`])]).filter(([, , min, c]) => c < min);
    assert.deepEqual(fallas.map(([t, f, min, c]) => `${t} sobre ${f}: ${c.toFixed(2)} < ${min}`), []);
  });
  test(`las líneas se distinguen del fondo de la malla (tema ${tema})`, () => {
    const fondo = vars['c-light-surface-container-lowest'];
    for (const n of ['linea-cadena', 'linea-habilita', 'linea-aprobada', 'linea-bloqueo']) assert.ok(contraste(vars[n], fondo) >= 2, `${n}: ${contraste(vars[n], fondo).toFixed(2)}`);
  });
}
