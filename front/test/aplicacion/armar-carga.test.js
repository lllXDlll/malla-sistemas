// Armado de la carga del semestre (HU10, HU11, HU12), con el catálogo real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearArmadorCarga } from '../../public/js/aplicacion/armar-carga.js';
import { CURSOS_REALES as cursos } from '../dominio/catalogo-real.js';

const codigos = (armador) => armador.disponibles().map(({ curso }) => curso.codigo);

test('sin avance: la lista tiene MA-181, no tiene IS-282 y excluye lo que ya está en la carga', () => {
  const armador = crearArmadorCarga({ cursos, estados: {} });
  assert.ok(codigos(armador).includes('MA-181'));
  assert.ok(!codigos(armador).includes('IS-282'));
  armador.agregar('MA-181');
  assert.ok(!codigos(armador).includes('MA-181'));
});

test('los cursos aprobados no están en la lista y lo habilitado por ellos sí', () => {
  const armador = crearArmadorCarga({ cursos, estados: { 'IS-181': 'aprobado', 'IS-182': 'aprobado' } });
  assert.ok(!codigos(armador).includes('IS-181'));
  assert.ok(!codigos(armador).includes('IS-182'));
  assert.ok(codigos(armador).includes('IS-281'));
});

test('agregar y quitar MA-181 cambia el total de 0 a 5 y de vuelta a 0', () => {
  const armador = crearArmadorCarga({ cursos, estados: {} });
  assert.equal(armador.resumen().total, 0);
  armador.agregar('MA-181');
  assert.equal(armador.resumen().total, 5);
  assert.deepEqual(armador.resumen().elegidos.map((curso) => curso.codigo), ['MA-181']);
  armador.quitar('MA-181');
  assert.equal(armador.resumen().total, 0);
  assert.ok(codigos(armador).includes('MA-181'));
});

test('una carga de 23 créditos excede el máximo y con invicto es válida', () => {
  const armador = crearArmadorCarga({ cursos, estados: {} });
  for (const codigo of ['BI-181', 'FI-181', 'IS-181', 'LE-181', 'MA-181', 'IS-182']) armador.agregar(codigo);
  const sinInvicto = armador.resumen();
  assert.equal(sinInvicto.total, 23);
  assert.deepEqual(sinInvicto.errores, [{ tipo: 'excede_maximo', total: 23, maximo: 22 }]);
  armador.cambiarInvicto(true);
  assert.equal(armador.resumen().maximo, 26);
  assert.deepEqual(armador.resumen().errores, []);
  assert.equal(armador.resumen().invicto, true);
});

test('un código repetido o desconocido no se agrega dos veces ni rompe nada', () => {
  const armador = crearArmadorCarga({ cursos, estados: {} });
  armador.agregar('MA-181');
  armador.agregar('MA-181');
  armador.agregar('XX-999');
  assert.deepEqual(armador.resumen().elegidos.map((curso) => curso.codigo), ['MA-181']);
});

test('el armador no recibe ningún repositorio de progreso', () => {
  assert.equal(crearArmadorCarga.length, 1);
  const armador = crearArmadorCarga({ cursos, estados: {} });
  assert.deepEqual(Object.keys(armador).sort(), ['agregar', 'cambiarInvicto', 'disponibles', 'quitar', 'resumen']);
});
