// Adaptador de progreso del invitado (HU05, P14) con un localStorage falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAVE_PROGRESO_INVITADO, crearProgresoLocal } from '../../public/js/infraestructura/progreso-local.js';

function almacenFalso(inicial = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => datos.set(clave, String(valor)),
    removeItem: (clave) => datos.delete(clave),
  };
}

function almacenRoto() {
  const falla = () => { throw new Error('SecurityError'); };
  return { getItem: falla, setItem: falla, removeItem: falla };
}

test('usa la clave malla-sistemas:progreso-invitado', () => {
  assert.equal(CLAVE_PROGRESO_INVITADO, 'malla-sistemas:progreso-invitado');
});

test('sin nada guardado, listar devuelve {}', async () => {
  const progreso = crearProgresoLocal({ almacen: almacenFalso() });
  assert.deepEqual(await progreso.listar(), {});
});

test('guardar y quitar persisten en el almacén como JSON', async () => {
  const almacen = almacenFalso();
  const progreso = crearProgresoLocal({ almacen });
  await progreso.guardar('IS-181', 'aprobado');
  await progreso.guardar('FI-181', 'desaprobado');
  await progreso.quitar('IS-181');
  assert.deepEqual(JSON.parse(almacen.datos.get(CLAVE_PROGRESO_INVITADO)), { 'FI-181': 'desaprobado' });
  assert.deepEqual(await crearProgresoLocal({ almacen }).listar(), { 'FI-181': 'desaprobado' });
});

test('listar devuelve una copia', async () => {
  const progreso = crearProgresoLocal({ almacen: almacenFalso() });
  await progreso.guardar('IS-181', 'aprobado');
  const copia = await progreso.listar();
  copia['IS-182'] = 'aprobado';
  assert.deepEqual(await progreso.listar(), { 'IS-181': 'aprobado' });
});

test('JSON dañado o que no es un objeto da {}', async () => {
  for (const valor of ['{no es json', '[1,2]', '"texto"', 'null', '5']) {
    const progreso = crearProgresoLocal({ almacen: almacenFalso({ [CLAVE_PROGRESO_INVITADO]: valor }) });
    assert.deepEqual(await progreso.listar(), {}, valor);
  }
});

test('si el almacén lanza errores, sigue funcionando en memoria', async () => {
  const progreso = crearProgresoLocal({ almacen: almacenRoto() });
  assert.deepEqual(await progreso.listar(), {});
  await progreso.guardar('IS-181', 'aprobado');
  assert.deepEqual(await progreso.listar(), { 'IS-181': 'aprobado' });
  await progreso.quitar('IS-181');
  assert.deepEqual(await progreso.listar(), {});
});

test('sin almacén disponible, funciona en memoria', async () => {
  const progreso = crearProgresoLocal({ almacen: undefined });
  await progreso.guardar('IS-181', 'aprobado');
  assert.deepEqual(await progreso.listar(), { 'IS-181': 'aprobado' });
});

test('vaciar borra la clave del invitado y deja listar en {}', async () => {
  const almacen = almacenFalso({ otra: 'x' });
  const progreso = crearProgresoLocal({ almacen });
  await progreso.guardar('IS-181', 'aprobado');
  await progreso.vaciar();
  assert.equal(almacen.datos.has(CLAVE_PROGRESO_INVITADO), false);
  assert.equal(almacen.datos.get('otra'), 'x');
  assert.deepEqual(await progreso.listar(), {});
  assert.deepEqual(await crearProgresoLocal({ almacen }).listar(), {});
});

test('vaciar con el almacén roto no falla y vacía la memoria', async () => {
  const progreso = crearProgresoLocal({ almacen: almacenRoto() });
  await progreso.guardar('IS-181', 'aprobado');
  await progreso.vaciar();
  assert.deepEqual(await progreso.listar(), {});
});
