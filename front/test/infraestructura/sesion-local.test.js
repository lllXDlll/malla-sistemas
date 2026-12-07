// Estado de sesión recordado (barra superior estable), con un almacén falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAVE_SESION, crearSesionLocal } from '../../public/js/infraestructura/sesion-local.js';

function almacenFalso(inicial = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem: (c) => (datos.has(c) ? datos.get(c) : null),
    setItem: (c, v) => datos.set(c, String(v)),
    removeItem: (c) => datos.delete(c),
  };
}

test('usa la clave malla-sistemas:sesion', () => {
  assert.equal(CLAVE_SESION, 'malla-sistemas:sesion');
});

test('sin datos guardados lee null (invitado)', () => {
  assert.equal(crearSesionLocal({ almacen: almacenFalso() }).leer(), null);
});

test('guarda solo el nombre, nunca el correo', () => {
  const almacen = almacenFalso();
  crearSesionLocal({ almacen }).guardar({ nombre: 'Ana', email: 'ana@x.pe' });
  assert.deepEqual(JSON.parse(almacen.datos.get(CLAVE_SESION)), { nombre: 'Ana' });
  assert.deepEqual(crearSesionLocal({ almacen }).leer(), { nombre: 'Ana' });
});

test('guardar(null) borra la clave', () => {
  const almacen = almacenFalso({ [CLAVE_SESION]: '{"nombre":"Ana"}' });
  crearSesionLocal({ almacen }).guardar(null);
  assert.equal(almacen.datos.has(CLAVE_SESION), false);
  assert.equal(crearSesionLocal({ almacen }).leer(), null);
});

test('un valor guardado inválido se lee como invitado', () => {
  for (const valor of ['no-json', '{}', '{"nombre":""}', '{"nombre":3}', 'null']) {
    assert.equal(crearSesionLocal({ almacen: almacenFalso({ [CLAVE_SESION]: valor }) }).leer(), null, valor);
  }
});

test('con el almacén bloqueado no lanza errores y lee invitado', () => {
  const roto = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); }, removeItem() { throw new Error('bloqueado'); } };
  const sesion = crearSesionLocal({ almacen: roto });
  assert.doesNotThrow(() => sesion.guardar({ nombre: 'Ana' }));
  assert.doesNotThrow(() => sesion.guardar(null));
  assert.equal(sesion.leer(), null);
  assert.equal(crearSesionLocal({ almacen: undefined }).leer(), null);
});
