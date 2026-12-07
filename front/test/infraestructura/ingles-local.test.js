// Casilla de inglés (HU07, P09) con un localStorage falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAVE_INGLES, crearInglesLocal } from '../../public/js/infraestructura/ingles-local.js';

function almacenFalso(inicial = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => datos.set(clave, String(valor)),
  };
}

function almacenRoto() {
  const falla = () => { throw new Error('SecurityError'); };
  return { getItem: falla, setItem: falla };
}

test('usa la clave malla-sistemas:ingles-acreditado', () => {
  assert.equal(CLAVE_INGLES, 'malla-sistemas:ingles-acreditado');
});

test('sin nada guardado, la casilla está desmarcada', () => {
  assert.equal(crearInglesLocal({ almacen: almacenFalso() }).leer(), false);
});

test('la casilla se guarda y se lee desde otra instancia', () => {
  const almacen = almacenFalso();
  crearInglesLocal({ almacen }).guardar(true);
  assert.equal(almacen.datos.get(CLAVE_INGLES), 'true');
  assert.equal(crearInglesLocal({ almacen }).leer(), true);
  const otra = crearInglesLocal({ almacen });
  otra.guardar(false);
  assert.equal(crearInglesLocal({ almacen }).leer(), false);
});

test('un valor raro guardado cuenta como desmarcado', () => {
  assert.equal(crearInglesLocal({ almacen: almacenFalso({ [CLAVE_INGLES]: 'quizas' }) }).leer(), false);
});

test('si el almacén falla, la casilla sigue en memoria sin errores', () => {
  const ingles = crearInglesLocal({ almacen: almacenRoto() });
  assert.equal(ingles.leer(), false);
  ingles.guardar(true);
  assert.equal(ingles.leer(), true);
});

test('sin almacén (undefined) funciona en memoria', () => {
  const ingles = crearInglesLocal({ almacen: undefined });
  ingles.guardar(true);
  assert.equal(ingles.leer(), true);
});
