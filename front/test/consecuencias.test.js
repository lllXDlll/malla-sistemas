// Textos del aviso de cursos bloqueados (HU22).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoAvisoBloqueo } from '../public/js/ui/consecuencias.js';

test('plural: se bloquean 2 cursos', () => {
  assert.equal(textoAvisoBloqueo({ cantidad: 2, creditos: 6 }), 'Se bloquean 2 cursos (6 créditos)');
});

test('singular: se bloquea 1 curso', () => {
  assert.equal(textoAvisoBloqueo({ cantidad: 1, creditos: 3 }), 'Se bloquea 1 curso (3 créditos)');
});

test('sin dependientes: no se bloquea ningún curso', () => {
  assert.equal(textoAvisoBloqueo({ cantidad: 0, creditos: 0 }), 'No se bloquea ningún curso');
});

test('simulación: prefijo "Simulación: "', () => {
  assert.equal(textoAvisoBloqueo({ cantidad: 2, creditos: 6, simulacion: true }), 'Simulación: se bloquean 2 cursos (6 créditos)');
});
