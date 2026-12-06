// Caso de uso de marcar estados (HU05, HU06) con un progreso falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMarcadorEstado } from '../../public/js/aplicacion/marcar-estado.js';
import { CURSOS_PRUEBA as cursos } from '../dominio/catalogo-prueba.js';

const A = 'aprobado';
const D = 'desaprobado';

function progresoFalso(inicial = {}) {
  const datos = { ...inicial };
  const llamadas = [];
  return {
    datos,
    llamadas,
    async listar() { return { ...datos }; },
    async guardar(codigo, estado) { llamadas.push(['guardar', codigo, estado]); datos[codigo] = estado; },
    async quitar(codigo) { llamadas.push(['quitar', codigo]); delete datos[codigo]; },
  };
}

test('cargar normaliza el avance guardado y quita lo descartado', async () => {
  const progreso = progresoFalso({ 'IS-182': A, 'IS-282': A, 'XX-999': A, 'IS-181': 'otro' });
  const marcador = crearMarcadorEstado({ progreso });
  const modelo = await marcador.cargar(cursos);
  assert.deepEqual(modelo.estados, { 'IS-182': A });
  assert.deepEqual(progreso.datos, { 'IS-182': A });
  assert.deepEqual(progreso.llamadas.map(([op, c]) => `${op} ${c}`).sort(), ['quitar IS-181', 'quitar IS-282', 'quitar XX-999']);
});

test('el modelo de vista trae créditos, evaluaciones y semestres aprobables (D01, D02)', async () => {
  const marcador = crearMarcadorEstado({ progreso: progresoFalso({ 'MA-181': A, 'LE-181': A, 'FI-181': D }) });
  const modelo = await marcador.cargar(cursos);
  assert.equal(modelo.creditos, 8);
  assert.equal(modelo.evaluaciones['FI-181'].desaprobado, true);
  assert.equal(modelo.evaluaciones['IS-282'].situacion, 'bloqueado');
  assert.equal(modelo.semestresAprobables[1], true);
  assert.equal(modelo.semestresAprobables[4], false);
});

test('previsualizar no guarda nada', async () => {
  const progreso = progresoFalso({ 'IS-182': A, 'IS-281': A, 'IS-282': A });
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  const resultado = marcador.previsualizar('IS-281', 'pendiente');
  assert.deepEqual(resultado.desmarcados, ['IS-282']);
  assert.deepEqual(progreso.llamadas, []);
  assert.deepEqual(marcador.estados(), { 'IS-182': A, 'IS-281': A, 'IS-282': A });
});

test('confirmar guarda y quita solo los cursos cambiados (D13)', async () => {
  const progreso = progresoFalso({ 'IS-182': A, 'IS-281': A, 'IS-282': A });
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  const modelo = await marcador.confirmar(marcador.previsualizar('IS-281', 'pendiente'));
  assert.deepEqual(modelo.estados, { 'IS-182': A });
  assert.deepEqual(progreso.llamadas, [['quitar', 'IS-281'], ['quitar', 'IS-282']]);
});

test('confirmar un cambio de valor llama a guardar (D26)', async () => {
  const progreso = progresoFalso({ 'IS-182': A, 'IS-281': A });
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  await marcador.confirmar(marcador.previsualizar('IS-281', 'desaprobado'));
  assert.deepEqual(progreso.llamadas, [['guardar', 'IS-281', D]]);
});

test('confirmar un resultado no permitido no cambia nada (D28)', async () => {
  const progreso = progresoFalso();
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  const resultado = marcador.previsualizar('IS-282', 'aprobado');
  assert.equal(resultado.permitido, false);
  const modelo = await marcador.confirmar(resultado);
  assert.deepEqual(modelo.estados, {});
  assert.deepEqual(progreso.llamadas, []);
});

test('aprobarSemestre no actúa si el semestre no es aprobable (D32)', async () => {
  const progreso = progresoFalso();
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  const modelo = await marcador.aprobarSemestre(4);
  assert.deepEqual(modelo.estados, {});
  assert.deepEqual(progreso.llamadas, []);
});

test('aprobarSemestre aprueba los cursos sin aprobar del semestre (D33)', async () => {
  const progreso = progresoFalso({ 'IS-182': A, 'IS-281': A });
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  const modelo = await marcador.aprobarSemestre(4);
  assert.equal(modelo.estados['IS-282'], A);
  assert.deepEqual(progreso.llamadas, [['guardar', 'IS-282', A]]);
});

test('aprobarSemestre convierte un desaprobado en aprobado', async () => {
  const progreso = progresoFalso({ 'FI-181': D });
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  const modelo = await marcador.aprobarSemestre(1);
  const semestre1 = cursos.filter((c) => c.semestre === 1).map((c) => c.codigo);
  assert.ok(semestre1.every((codigo) => modelo.estados[codigo] === A));
  assert.equal(modelo.creditos, semestre1.reduce((s, c) => s + cursos.find((x) => x.codigo === c).creditos, 0));
});
