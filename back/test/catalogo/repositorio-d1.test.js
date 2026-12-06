import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRepositorioCursosD1 } from '../../src/modules/catalogo/infrastructure/repositorio-cursos-d1.js';

// D1 falso: registra cada sentencia preparada y devuelve las filas configuradas.
function crearD1Falso(respuestas) {
  const consultas = [];
  return {
    consultas,
    prepare(sql) {
      const consulta = { sql, params: [] };
      consultas.push(consulta);
      const respuesta = respuestas.shift() ?? [];
      return {
        bind(...params) {
          consulta.params = params;
          return this;
        },
        async all() {
          return { results: respuesta };
        },
        async first() {
          return respuesta[0] ?? null;
        },
      };
    },
  };
}

const FILA_IS_882 = {
  codigo: 'IS-882', nombre: 'Desarrollo web', creditos: 3, ht: 2, hp: 0, hl: 2, serie: 400, semestre: 8,
  tipo: 'especialidad', electivo: 1, no_exonerable: 0, creditos_minimos: 126, prerrequisitos: '[]',
};
const FILA_IS_582 = {
  codigo: 'IS-582', nombre: 'Trabajo de investigación', creditos: 3, ht: 2, hp: 0, hl: 2, serie: 500, semestre: 10,
  tipo: 'especifico', electivo: 0, no_exonerable: 1, creditos_minimos: 63, prerrequisitos: '["IS-581"]',
};

test('listarCursos hace una sola consulta y convierte las columnas al formato JSON', async () => {
  const db = crearD1Falso([[FILA_IS_882, FILA_IS_582]]);
  const cursos = await crearRepositorioCursosD1(db).listarCursos();
  assert.equal(db.consultas.length, 1);
  assert.match(db.consultas[0].sql, /LEFT JOIN prerrequisitos/i);
  assert.deepEqual(cursos[0], {
    codigo: 'IS-882', nombre: 'Desarrollo web', creditos: 3, ht: 2, hp: 0, hl: 2, serie: 400, semestre: 8,
    tipo: 'especialidad', electivo: true, noExonerable: false, creditosMinimos: 126, prerrequisitos: [],
  });
  assert.equal(cursos[1].noExonerable, true);
  assert.equal(cursos[1].electivo, false);
  assert.deepEqual(cursos[1].prerrequisitos, ['IS-581']);
});

test('los prerrequisitos salen ordenados y sin nulos', async () => {
  const fila = { ...FILA_IS_582, prerrequisitos: '["IS-581","IS-482",null]' };
  const [curso] = await crearRepositorioCursosD1(crearD1Falso([[fila]])).listarCursos();
  assert.deepEqual(curso.prerrequisitos, ['IS-482', 'IS-581']);
});

test('obtenerCurso usa un parámetro enlazado y devuelve null si no existe', async () => {
  const db = crearD1Falso([[FILA_IS_582], []]);
  const repositorio = crearRepositorioCursosD1(db);
  assert.equal((await repositorio.obtenerCurso('IS-582')).codigo, 'IS-582');
  assert.deepEqual(db.consultas[0].params, ['IS-582']);
  assert.doesNotMatch(db.consultas[0].sql, /IS-582/);
  assert.equal(await repositorio.obtenerCurso('XX-999'), null);
});

test('listarDesbloquea devuelve los códigos de los dependientes directos', async () => {
  const db = crearD1Falso([[{ curso: 'IS-282' }, { curso: 'IS-286' }, { curso: 'IS-381' }]]);
  assert.deepEqual(await crearRepositorioCursosD1(db).listarDesbloquea('IS-281'), ['IS-282', 'IS-286', 'IS-381']);
  assert.deepEqual(db.consultas[0].params, ['IS-281']);
});

test('listarRequisitos devuelve categoria, cantidad y creditos', async () => {
  const filas = [{ categoria: 'obligatorias', cantidad: 56, creditos: 202 }];
  assert.deepEqual(await crearRepositorioCursosD1(crearD1Falso([filas])).listarRequisitos(), filas);
});

test('existenCursos hace una sola consulta con los códigos como un parámetro JSON', async () => {
  const db = crearD1Falso([[{ codigo: 'IS-281' }]]);
  const existen = await crearRepositorioCursosD1(db).existenCursos(['IS-281', 'XX-999']);
  assert.deepEqual(existen, ['IS-281']);
  assert.equal(db.consultas.length, 1);
  assert.deepEqual(db.consultas[0].params, ['["IS-281","XX-999"]']);
});
