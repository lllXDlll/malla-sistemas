import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearListarProgreso } from '../../src/modules/progreso/application/listar-progreso.js';
import { crearGuardarEstado } from '../../src/modules/progreso/application/guardar-estado.js';
import { crearQuitarEstado } from '../../src/modules/progreso/application/quitar-estado.js';
import { crearRepositorioProgresoD1 } from '../../src/modules/progreso/infrastructure/repositorio-progreso-d1.js';
import { ErrorNoEncontrado, ErrorValidacion } from '../../src/shared/errores-dominio.js';
import { crearCatalogoFalso, crearRepositorioProgresoFalso } from './falsos.js';
import { crearRelojFalso } from '../cuentas/falsos.js';

function crear() {
  const repositorio = crearRepositorioProgresoFalso();
  const reloj = crearRelojFalso();
  return {
    repositorio,
    reloj,
    listar: crearListarProgreso({ repositorio }),
    guardar: crearGuardarEstado({ repositorio, catalogo: crearCatalogoFalso(), reloj }),
    quitar: crearQuitarEstado({ repositorio }),
  };
}

test('cuenta nueva: progreso vacío', async () => {
  assert.deepEqual(await crear().listar('A'), { progreso: [] });
});

test('guardar devuelve codigo, estado y actualizadoEn, y aparece en la lista', async () => {
  const p = crear();
  assert.deepEqual(await p.guardar({ usuarioId: 'A', codigo: 'IS-281', estado: 'aprobado' }),
    { codigo: 'IS-281', estado: 'aprobado', actualizadoEn: '2026-12-06T10:00:00.000Z' });
  assert.deepEqual((await p.listar('A')).progreso,
    [{ codigo: 'IS-281', estado: 'aprobado', actualizadoEn: '2026-12-06T10:00:00.000Z' }]);
});

test('el upsert cambia el estado y la fecha de la misma fila', async () => {
  const p = crear();
  await p.guardar({ usuarioId: 'A', codigo: 'IS-281', estado: 'aprobado' });
  p.reloj.avanzarMinutos(1);
  await p.guardar({ usuarioId: 'A', codigo: 'IS-281', estado: 'desaprobado' });
  assert.deepEqual((await p.listar('A')).progreso,
    [{ codigo: 'IS-281', estado: 'desaprobado', actualizadoEn: '2026-12-06T10:01:00.000Z' }]);
});

test('estado inválido es 400 (antes de consultar el catálogo); curso inexistente es 404', async () => {
  const p = crear();
  for (const estado of ['pendiente', undefined, 'APROBADO']) {
    await assert.rejects(p.guardar({ usuarioId: 'A', codigo: 'XX-999', estado }), ErrorValidacion);
  }
  await assert.rejects(p.guardar({ usuarioId: 'A', codigo: 'XX-999', estado: 'aprobado' }), ErrorNoEncontrado);
  assert.equal(p.repositorio.filas.size, 0);
});

test('quitar una fila inexistente no falla', async () => {
  await crear().quitar({ usuarioId: 'A', codigo: 'IS-281' });
});

test('cuentas aisladas: B no ve ni borra el avance de A', async () => {
  const p = crear();
  await p.guardar({ usuarioId: 'A', codigo: 'IS-281', estado: 'aprobado' });
  assert.deepEqual((await p.listar('B')).progreso, []);
  await p.quitar({ usuarioId: 'B', codigo: 'IS-281' });
  assert.equal((await p.listar('A')).progreso.length, 1);
});

test('repositorio D1: filtra siempre por usuario_id, upsert con ON CONFLICT y parámetros enlazados', async () => {
  const consultas = [];
  const db = {
    prepare(sql) {
      const c = { sql, params: [] };
      consultas.push(c);
      return {
        bind(...params) { c.params = params; return this; },
        async all() { return { results: [{ curso_codigo: 'IS-281', estado: 'aprobado', actualizado_en: 'f' }] }; },
        async run() { return { success: true }; },
      };
    },
  };
  const repo = crearRepositorioProgresoD1(db);
  assert.deepEqual(await repo.listar('A'), [{ codigo: 'IS-281', estado: 'aprobado', actualizadoEn: 'f' }]);
  await repo.guardar({ usuarioId: 'A', codigo: 'IS-281', estado: 'aprobado', actualizadoEn: 'f' });
  await repo.quitar({ usuarioId: 'A', codigo: 'IS-281' });
  for (const { sql } of consultas) {
    assert.match(sql, /usuario_id/);
    assert.ok(!sql.includes('IS-281') && !/'A'/.test(sql));
  }
  assert.match(consultas[1].sql, /ON CONFLICT \(usuario_id, curso_codigo\) DO UPDATE/);
  assert.match(consultas[2].sql, /WHERE usuario_id = \? AND curso_codigo = \?/);
  assert.deepEqual(consultas.map((c) => c.params), [['A'], ['A', 'IS-281', 'aprobado', 'f'], ['A', 'IS-281']]);
});
