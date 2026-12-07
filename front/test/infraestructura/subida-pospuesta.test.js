// Marca "Ahora no" de la subida del avance (HU20) en sessionStorage, con un almacén falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAVE_SUBIDA_POSPUESTA, crearSubidaPospuesta } from '../../public/js/infraestructura/subida-pospuesta.js';

function almacenFalso() {
  const datos = new Map();
  return { datos, getItem: (c) => (datos.has(c) ? datos.get(c) : null), setItem: (c, v) => datos.set(c, String(v)) };
}

test('usa la clave malla-sistemas:subida-pospuesta', () => {
  assert.equal(CLAVE_SUBIDA_POSPUESTA, 'malla-sistemas:subida-pospuesta');
});

test('sin marca no está pospuesta; posponer la guarda y otra instancia la lee', () => {
  const almacen = almacenFalso();
  const marca = crearSubidaPospuesta({ almacen });
  assert.equal(marca.estaPospuesta(), false);
  marca.posponer();
  assert.equal(marca.estaPospuesta(), true);
  assert.equal(almacen.datos.get(CLAVE_SUBIDA_POSPUESTA), 'true');
  assert.equal(crearSubidaPospuesta({ almacen }).estaPospuesta(), true);
});

test('con el almacén roto o sin almacén la marca sigue en memoria', () => {
  const falla = () => { throw new Error('SecurityError'); };
  for (const almacen of [{ getItem: falla, setItem: falla }, undefined]) {
    const marca = crearSubidaPospuesta({ almacen });
    assert.equal(marca.estaPospuesta(), false);
    marca.posponer();
    assert.equal(marca.estaPospuesta(), true);
  }
});
