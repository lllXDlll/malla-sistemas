// Importar un respaldo del avance (HU08).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importarAvance, MENSAJE_RESPALDO_INVALIDO } from '../../public/js/aplicacion/importar-avance.js';
import { crearRespaldo } from '../../public/js/dominio/respaldo.js';
import { CURSOS_PRUEBA as cursos } from '../dominio/catalogo-prueba.js';

function progresoFalso({ fallarEn = null } = {}) {
  const llamadas = [];
  return {
    llamadas,
    async listar() { llamadas.push(['listar']); return {}; },
    async guardar(codigo, estado) {
      if (codigo === fallarEn) throw Object.assign(new Error('sesión vencida'), { status: 401 });
      llamadas.push(['guardar', codigo, estado]);
    },
    async quitar(codigo) { llamadas.push(['quitar', codigo]); },
  };
}

test('importar lo exportado no hace ninguna llamada y devuelve el mismo avance', async () => {
  const estadosActuales = { 'IS-181': 'aprobado', 'MA-181': 'desaprobado' };
  const progreso = progresoFalso();
  const resultado = await importarAvance({ cursos, estadosActuales, progreso, respaldo: crearRespaldo(estadosActuales) });
  assert.deepEqual(progreso.llamadas, []);
  assert.deepEqual(resultado, { estados: estadosActuales, importados: 2, ignorados: [], pendientes: [] });
});

test('un curso nuevo se guarda y uno que ya no está se quita (quitar va primero)', async () => {
  const progreso = progresoFalso();
  const resultado = await importarAvance({
    cursos,
    estadosActuales: { 'FI-181': 'aprobado', 'MA-181': 'aprobado' },
    progreso,
    respaldo: { progreso: [{ codigo: 'MA-181', estado: 'desaprobado' }, { codigo: 'IS-181', estado: 'aprobado' }] },
  });
  assert.deepEqual(progreso.llamadas, [['quitar', 'FI-181'], ['guardar', 'IS-181', 'aprobado'], ['guardar', 'MA-181', 'desaprobado']]);
  assert.deepEqual(resultado.estados, { 'IS-181': 'aprobado', 'MA-181': 'desaprobado' });
  assert.equal(resultado.importados, 2);
});

test('IS-281 sin IS-182 queda en pendientes y no se guarda (R14)', async () => {
  const progreso = progresoFalso();
  const resultado = await importarAvance({ cursos, estadosActuales: {}, progreso, respaldo: { progreso: [{ codigo: 'IS-281', estado: 'aprobado' }, { codigo: 'IS-181', estado: 'aprobado' }] } });
  assert.deepEqual(resultado.pendientes, ['IS-281']);
  assert.deepEqual(progreso.llamadas, [['guardar', 'IS-181', 'aprobado']]);
});

test('XX-999 va a ignorados', async () => {
  const resultado = await importarAvance({ cursos, estadosActuales: {}, progreso: progresoFalso(), respaldo: { progreso: [{ codigo: 'IS-181', estado: 'aprobado' }, { codigo: 'XX-999', estado: 'aprobado' }] } });
  assert.deepEqual(resultado.ignorados, ['XX-999']);
  assert.equal(resultado.importados, 1);
});

test('un respaldo no válido lanza el error sin llamar al progreso', async () => {
  const progreso = progresoFalso();
  await assert.rejects(importarAvance({ cursos, estadosActuales: { 'IS-181': 'aprobado' }, progreso, respaldo: { otra: 1 } }), { message: MENSAJE_RESPALDO_INVALIDO });
  assert.deepEqual(progreso.llamadas, []);
});

test('si guardar falla, el error sube', async () => {
  const progreso = progresoFalso({ fallarEn: 'MA-181' });
  await assert.rejects(importarAvance({ cursos, estadosActuales: {}, progreso, respaldo: { progreso: [{ codigo: 'IS-181', estado: 'aprobado' }, { codigo: 'MA-181', estado: 'aprobado' }] } }), { status: 401 });
  assert.deepEqual(progreso.llamadas, [['guardar', 'IS-181', 'aprobado']]);
});
