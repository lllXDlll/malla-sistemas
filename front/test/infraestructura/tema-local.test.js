// Preferencia de tema (modo oscuro) en localStorage, con un almacén falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAVE_TEMA, crearTemaLocal } from '../../public/js/infraestructura/tema-local.js';

function almacenFalso(inicial = {}) {
  const datos = new Map(Object.entries(inicial));
  return { datos, getItem: (c) => (datos.has(c) ? datos.get(c) : null), setItem: (c, v) => datos.set(c, String(v)) };
}

test('usa la clave malla-sistemas:tema', () => {
  assert.equal(CLAVE_TEMA, 'malla-sistemas:tema');
});

test('sin preferencia guardada lee "sistema"', () => {
  assert.equal(crearTemaLocal({ almacen: almacenFalso() }).leer(), 'sistema');
});

test('guarda y otra instancia lee la preferencia', () => {
  const almacen = almacenFalso();
  crearTemaLocal({ almacen }).guardar('oscuro');
  assert.equal(almacen.datos.get(CLAVE_TEMA), 'oscuro');
  assert.equal(crearTemaLocal({ almacen }).leer(), 'oscuro');
});

test('un valor guardado inválido se lee como "sistema" y no se guarda uno inválido', () => {
  assert.equal(crearTemaLocal({ almacen: almacenFalso({ [CLAVE_TEMA]: 'azul' }) }).leer(), 'sistema');
  const almacen = almacenFalso();
  crearTemaLocal({ almacen }).guardar('azul');
  assert.equal(almacen.datos.get(CLAVE_TEMA), 'sistema');
});

test('con el almacén roto o sin almacén la preferencia vive en memoria', () => {
  const falla = () => { throw new Error('SecurityError'); };
  for (const almacen of [{ getItem: falla, setItem: falla }, undefined]) {
    const tema = crearTemaLocal({ almacen });
    assert.equal(tema.leer(), 'sistema');
    tema.guardar('claro');
    assert.equal(tema.leer(), 'claro');
    assert.equal(crearTemaLocal({ almacen }).leer(), 'sistema');
  }
});
