// Subir el avance del invitado a la cuenta (HU20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contarPendientesDeSubir, subirAvance } from '../../public/js/aplicacion/subir-avance.js';
import { CURSOS_PRUEBA as cursos } from '../dominio/catalogo-prueba.js';

function localFalso(inicial) {
  let estados = { ...inicial };
  return {
    vaciado: false,
    async listar() { return { ...estados }; },
    async vaciar() { estados = {}; this.vaciado = true; },
  };
}

function remotoFalso(inicial, { fallar = false } = {}) {
  const estados = { ...inicial };
  return {
    estados,
    enviados: [],
    async listar() { return { ...estados }; },
    async importar(filas) {
      this.enviados.push(filas);
      if (fallar) throw Object.assign(new Error('Ocurrió un error. Intenta de nuevo.'), { status: 500 });
      let agregados = 0;
      for (const { codigo, estado } of filas) if (!estados[codigo]) { estados[codigo] = estado; agregados += 1; }
      return { agregados, ignorados: [] };
    },
  };
}

const CINCO = { 'IS-181': 'aprobado', 'MA-181': 'aprobado', 'FI-181': 'desaprobado', 'IS-182': 'aprobado', 'IS-281': 'aprobado' };

test('contarPendientesDeSubir: 5 con 5 cursos coherentes', () => {
  assert.equal(contarPendientesDeSubir(cursos, CINCO), 5);
});

test('contarPendientesDeSubir descuenta los incoherentes, los desconocidos y los valores no válidos', () => {
  assert.equal(contarPendientesDeSubir(cursos, { 'IS-281': 'aprobado', 'IS-282': 'aprobado', 'MA-181': 'aprobado' }), 1);
  assert.equal(contarPendientesDeSubir(cursos, { 'XX-999': 'aprobado', 'IS-181': 'pendiente', 'FI-181': 'desaprobado' }), 1);
  assert.equal(contarPendientesDeSubir(cursos, {}), 0);
  assert.equal(contarPendientesDeSubir(cursos, null), 0);
});

test('la cuenta manda: con IS-181 aprobado en la cuenta, se envía solo MA-181 y lo local se vacía', async () => {
  const local = localFalso({ 'IS-181': 'desaprobado', 'MA-181': 'aprobado' });
  const remoto = remotoFalso({ 'IS-181': 'aprobado' });
  const resultado = await subirAvance({ cursos, local, remoto });
  assert.deepEqual(remoto.enviados, [[{ codigo: 'MA-181', estado: 'aprobado' }]]);
  assert.deepEqual(remoto.estados, { 'IS-181': 'aprobado', 'MA-181': 'aprobado' });
  assert.equal(local.vaciado, true);
  assert.deepEqual(await local.listar(), {});
  assert.deepEqual(resultado, { enviados: 1 });
});

test('IS-281 sin IS-182 en ninguno de los dos avances no se envía', async () => {
  const local = localFalso({ 'IS-281': 'aprobado', 'FI-181': 'aprobado' });
  const remoto = remotoFalso({ 'IS-181': 'aprobado' });
  await subirAvance({ cursos, local, remoto });
  assert.deepEqual(remoto.enviados, [[{ codigo: 'FI-181', estado: 'aprobado' }]]);
});

test('IS-281 del invitado sí se envía si la cuenta tiene IS-182 aprobado', async () => {
  const local = localFalso({ 'IS-281': 'aprobado' });
  const remoto = remotoFalso({ 'IS-182': 'aprobado' });
  await subirAvance({ cursos, local, remoto });
  assert.deepEqual(remoto.enviados, [[{ codigo: 'IS-281', estado: 'aprobado' }]]);
});

test('se envían en el orden del plan', async () => {
  const local = localFalso(CINCO);
  const remoto = remotoFalso({});
  await subirAvance({ cursos, local, remoto });
  assert.deepEqual(remoto.enviados[0].map((f) => f.codigo), ['MA-181', 'FI-181', 'IS-181', 'IS-182', 'IS-281']);
});

test('sin filas nuevas no llama a importar y vacía lo local', async () => {
  const local = localFalso({ 'IS-181': 'desaprobado' });
  const remoto = remotoFalso({ 'IS-181': 'aprobado' });
  assert.deepEqual(await subirAvance({ cursos, local, remoto }), { enviados: 0 });
  assert.deepEqual(remoto.enviados, []);
  assert.equal(local.vaciado, true);
});

test('si importar falla, lo local no se vacía y el error sube', async () => {
  const local = localFalso({ 'MA-181': 'aprobado' });
  const remoto = remotoFalso({}, { fallar: true });
  await assert.rejects(subirAvance({ cursos, local, remoto }), (e) => e.status === 500);
  assert.equal(local.vaciado, false);
  assert.deepEqual(await local.listar(), { 'MA-181': 'aprobado' });
});
