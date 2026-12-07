// Catálogo real (62 cursos y 33 prerrequisitos) leído del seed del back, que se genera desde docs/03-DATOS.md.
// Solo para pruebas que nombran cursos reales (búsqueda, planificador). Tiene la forma de GET /api/cursos.
import { readFileSync } from 'node:fs';

const SQL = readFileSync(new URL('../../../back/seed/plan_2018.sql', import.meta.url), 'utf8');

function bloque(tabla) {
  const inicio = SQL.indexOf(`INSERT OR IGNORE INTO ${tabla} `);
  return SQL.slice(inicio, SQL.indexOf(';', inicio));
}

const filas = (texto) => [...texto.matchAll(/^\s*\((.+)\),?$/gm)].map(([, dentro]) =>
  [...dentro.matchAll(/'((?:[^']|'')*)'|(-?\d+)/g)].map(([, cadena, numero]) => (cadena !== undefined ? cadena.replace(/''/g, "'") : Number(numero))));

const requisitos = {};
for (const [curso, requiere] of filas(bloque('prerrequisitos'))) (requisitos[curso] ??= []).push(requiere);

export const CURSOS_REALES = Object.freeze(
  filas(bloque('cursos'))
    .map(([codigo, nombre, creditos, ht, hp, hl, serie, semestre, tipo, electivo, noExonerable, creditosMinimos]) => Object.freeze({
      codigo, nombre, creditos, ht, hp, hl, serie, semestre, tipo,
      electivo: electivo === 1,
      noExonerable: noExonerable === 1,
      creditosMinimos,
      prerrequisitos: Object.freeze((requisitos[codigo] ?? []).sort()),
    }))
    .sort((a, b) => a.semestre - b.semestre || a.codigo.localeCompare(b.codigo)),
);
