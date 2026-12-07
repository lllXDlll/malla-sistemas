// POST /api/progreso/importar (HU20): caso de uso, repositorio D1, rutas y conteo de consultas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearImportarProgreso } from '../../src/modules/progreso/application/importar-progreso.js';
import { crearRepositorioProgresoD1 } from '../../src/modules/progreso/infrastructure/repositorio-progreso-d1.js';
import { crearModuloCatalogo } from '../../src/modules/catalogo/index.js';
import { crearModuloCuentas } from '../../src/modules/cuentas/index.js';
import { crearModuloProgreso } from '../../src/modules/progreso/index.js';
import { crearRouter } from '../../src/shared/http/router.js';
import { ErrorValidacion } from '../../src/shared/errores-dominio.js';
import { crearCatalogoFalso, crearRepositorioProgresoFalso } from './falsos.js';
import {
  crearHasherFalso, crearRelojFalso, crearRepositorioUsuariosFalso, crearTokensFalsos, crearTurnstileFalso,
} from '../cuentas/falsos.js';

const CODIGOS = ['IS-181', 'IS-182', 'MA-181', 'FI-181', 'BI-181', 'LE-181', 'QU-181', 'IS-281', 'IS-282', 'MA-182', 'MA-281'];
const AHORA = '2026-12-06T10:00:00.000Z';

function crear() {
  const repositorio = crearRepositorioProgresoFalso();
  const importar = crearImportarProgreso({ repositorio, catalogo: crearCatalogoFalso(CODIGOS), reloj: crearRelojFalso() });
  return { repositorio, importar };
}

const filas = (repositorio, usuarioId = 'A') => repositorio.listar(usuarioId)
  .then((lista) => lista.map(({ codigo, estado }) => [codigo, estado]));

test('agrega solo lo nuevo: IS-181 sigue aprobado y MA-181 queda aprobado', async () => {
  const { repositorio, importar } = crear();
  await repositorio.guardar({ usuarioId: 'A', codigo: 'IS-181', estado: 'aprobado', actualizadoEn: 'antes' });
  const r = await importar({ usuarioId: 'A', progreso: [
    { codigo: 'IS-181', estado: 'desaprobado' }, { codigo: 'MA-181', estado: 'aprobado' },
  ] });
  assert.deepEqual(r, { agregados: 1, ignorados: [] });
  assert.deepEqual(await filas(repositorio), [['IS-181', 'aprobado'], ['MA-181', 'aprobado']]);
  assert.equal((await repositorio.listar('A'))[0].actualizadoEn, 'antes');
  assert.equal((await repositorio.listar('A'))[1].actualizadoEn, AHORA);
});

test('códigos inexistentes van a ignorados, sin repetir y ordenados', async () => {
  const { repositorio, importar } = crear();
  assert.deepEqual(await importar({ usuarioId: 'A', progreso: [{ codigo: 'XX-999', estado: 'aprobado' }] }),
    { agregados: 0, ignorados: ['XX-999'] });
  assert.deepEqual(await importar({ usuarioId: 'A', progreso: [
    { codigo: 'ZZ-1', estado: 'aprobado' }, { codigo: 'IS-181', estado: 'aprobado' },
    { codigo: 'AA-1', estado: 'aprobado' }, { codigo: 'ZZ-1', estado: 'desaprobado' },
  ] }), { agregados: 1, ignorados: ['AA-1', 'ZZ-1'] });
  assert.deepEqual(await filas(repositorio), [['IS-181', 'aprobado']]);
});

test('lista vacía: agregados 0 sin llamar a la inserción', async () => {
  const { repositorio, importar } = crear();
  let llamadas = 0;
  const original = repositorio.insertarNuevos;
  repositorio.insertarNuevos = (...a) => { llamadas += 1; return original(...a); };
  assert.deepEqual(await importar({ usuarioId: 'A', progreso: [] }), { agregados: 0, ignorados: [] });
  assert.deepEqual(await importar({ usuarioId: 'A', progreso: [{ codigo: 'XX-999', estado: 'aprobado' }] }),
    { agregados: 0, ignorados: ['XX-999'] });
  assert.equal(llamadas, 0);
});

test('un código repetido cuenta su primera fila', async () => {
  const { repositorio, importar } = crear();
  assert.deepEqual(await importar({ usuarioId: 'A', progreso: [
    { codigo: 'MA-181', estado: 'aprobado' }, { codigo: 'MA-181', estado: 'desaprobado' },
  ] }), { agregados: 1, ignorados: [] });
  assert.deepEqual(await filas(repositorio), [['MA-181', 'aprobado']]);
});

test('cuerpo no válido: ErrorValidacion y no escribe nada', async () => {
  const { repositorio, importar } = crear();
  const cien = Array.from({ length: 101 }, (_, i) => ({ codigo: `XX-${i}`, estado: 'aprobado' }));
  for (const progreso of [
    [{ codigo: 'MA-181', estado: 'aprobado' }, { codigo: 'IS-181', estado: 'pendiente' }],
    undefined, null, 'MA-181', { codigo: 'MA-181', estado: 'aprobado' },
    cien,
    [{ estado: 'aprobado' }], [{ codigo: 7, estado: 'aprobado' }], [null], ['MA-181'],
    [{ codigo: 'MA-181' }],
  ]) {
    await assert.rejects(importar({ usuarioId: 'A', progreso }), ErrorValidacion, JSON.stringify(progreso)?.slice(0, 60));
  }
  assert.equal(repositorio.filas.size, 0);
});

test('100 filas sí se aceptan', async () => {
  const { importar } = crear();
  const cien = Array.from({ length: 100 }, (_, i) => ({ codigo: `XX-${i}`, estado: 'aprobado' }));
  assert.equal((await importar({ usuarioId: 'A', progreso: cien })).ignorados.length, 100);
});

test('repositorio D1: insertarNuevos es una sentencia con json_each, 3 parámetros y DO NOTHING', async () => {
  const consultas = [];
  const db = {
    prepare(sql) {
      const c = { sql, params: [] };
      consultas.push(c);
      return {
        bind(...params) { c.params = params; return this; },
        async run() { return { success: true, meta: { changes: 2 } }; },
      };
    },
  };
  const repo = crearRepositorioProgresoD1(db);
  const lista = [{ codigo: 'MA-181', estado: 'aprobado' }, { codigo: 'FI-181', estado: 'desaprobado' }];
  assert.equal(await repo.insertarNuevos({ usuarioId: 'A', filas: lista, actualizadoEn: 'f' }), 2);
  assert.equal(consultas.length, 1);
  const [{ sql, params }] = consultas;
  assert.match(sql, /INSERT INTO progreso \(usuario_id, curso_codigo, estado, actualizado_en\)/);
  assert.match(sql, /FROM json_each\(\?\) WHERE true/);
  assert.match(sql, /ON CONFLICT \(usuario_id, curso_codigo\) DO NOTHING/);
  assert.ok(!sql.includes('MA-181') && !/'A'/.test(sql));
  assert.deepEqual(params, ['A', 'f', JSON.stringify(lista)]);
});

// Armado completo: catálogo y progreso sobre un D1 falso que cuenta consultas; la sesión usa
// el repositorio falso de cuentas, así que no suma consultas a D1.
function crearD1Falso(codigosDelPlan) {
  const tabla = new Map(); // `${usuario}|${codigo}` -> estado
  const consultas = [];
  return {
    tabla,
    consultas,
    prepare(sql) {
      const c = { sql, params: [] };
      consultas.push(c);
      return {
        bind(...params) { c.params = params; return this; },
        async all() {
          const pedidos = JSON.parse(c.params[0]);
          return { results: codigosDelPlan.filter((x) => pedidos.includes(x)).map((codigo) => ({ codigo })) };
        },
        async run() {
          const [usuario, , json] = c.params;
          let changes = 0;
          for (const { codigo, estado } of JSON.parse(json)) {
            const clave = `${usuario}|${codigo}`;
            if (!tabla.has(clave)) { tabla.set(clave, estado); changes += 1; }
          }
          return { success: true, meta: { changes } };
        },
      };
    },
  };
}

function crearApi() {
  const reloj = crearRelojFalso();
  const db = crearD1Falso(CODIGOS);
  const cuentas = crearModuloCuentas({
    env: {}, repositorio: crearRepositorioUsuariosFalso(), hasher: crearHasherFalso(),
    verificadorTurnstile: crearTurnstileFalso(), tokens: crearTokensFalsos(), reloj,
  });
  const catalogo = crearModuloCatalogo({ env: { DB: db } });
  const progreso = crearModuloProgreso({ env: { DB: db }, catalogo, cuentas, reloj });
  const router = crearRouter([...cuentas.rutas, ...progreso.rutas]);
  const pedir = (ruta, { metodo = 'GET', cuerpo, cookie } = {}) => router(new Request(`https://back.example${ruta}`, {
    method: metodo,
    headers: cookie ? { Cookie: cookie } : {},
    body: cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
  }));
  const crearCuenta = async (email) => {
    const r = await pedir('/api/registro', { metodo: 'POST', cuerpo: { nombre: 'X', email, password: 'secreto123', turnstileToken: 'ok' } });
    return /^(sesion=[^;]*);/.exec(r.headers.get('Set-Cookie'))[1];
  };
  return { pedir, crearCuenta, db };
}

test('POST /api/progreso/importar: 200 con agregados e ignorados; 10 cursos en 2 consultas a D1', async () => {
  const { pedir, crearCuenta, db } = crearApi();
  const cookie = await crearCuenta('prueba-a@x.com');
  db.consultas.length = 0;
  const progreso = CODIGOS.slice(0, 10).map((codigo) => ({ codigo, estado: 'aprobado' }));
  const r = await pedir('/api/progreso/importar', { metodo: 'POST', cuerpo: { progreso }, cookie });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { agregados: 10, ignorados: [] });
  assert.ok(db.consultas.length <= 2, `consultas: ${db.consultas.length}`);
  assert.equal(db.tabla.size, 10);

  db.consultas.length = 0;
  const otra = await pedir('/api/progreso/importar', {
    metodo: 'POST', cookie, cuerpo: { progreso: [{ codigo: 'XX-999', estado: 'aprobado' }, { codigo: 'MA-281', estado: 'aprobado' }] },
  });
  assert.deepEqual(await otra.json(), { agregados: 1, ignorados: ['XX-999'] });
  assert.ok(db.consultas.length <= 2);
});

test('POST /api/progreso/importar: 400 con cuerpo no válido y sin escribir', async () => {
  const { pedir, crearCuenta, db } = crearApi();
  const cookie = await crearCuenta('prueba-a@x.com');
  for (const cuerpo of ['no-json', [], { progreso: 'x' }, { progreso: [{ codigo: 'MA-181', estado: 'pendiente' }] }, {}]) {
    const r = await pedir('/api/progreso/importar', { metodo: 'POST', cuerpo, cookie });
    assert.equal(r.status, 400, JSON.stringify(cuerpo));
    assert.equal((await r.json()).error.codigo, 'validacion');
  }
  assert.equal(db.tabla.size, 0);
});

test('POST /api/progreso/importar sin sesión: 401 antes de leer el cuerpo, sin consultas', async () => {
  const { pedir, db } = crearApi();
  for (const cuerpo of [{ progreso: [{ codigo: 'MA-181', estado: 'aprobado' }] }, 'no-json']) {
    const r = await pedir('/api/progreso/importar', { metodo: 'POST', cuerpo });
    assert.equal(r.status, 401);
    assert.equal((await r.json()).error.codigo, 'no_autenticado');
  }
  assert.equal(db.consultas.length, 0);
  assert.equal(db.tabla.size, 0);
});

test('GET /api/progreso/importar: 405 con Allow: DELETE, POST, PUT', async () => {
  const { pedir } = crearApi();
  const r = await pedir('/api/progreso/importar');
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('Allow'), 'DELETE, POST, PUT');
});
