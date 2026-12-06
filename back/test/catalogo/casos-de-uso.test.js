import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRepositorioFalso } from './repositorio-falso.js';
import { crearListarCursos } from '../../src/modules/catalogo/application/listar-cursos.js';
import { crearObtenerCurso } from '../../src/modules/catalogo/application/obtener-curso.js';
import { crearListarRequisitos } from '../../src/modules/catalogo/application/listar-requisitos.js';
import { crearExistenCursos } from '../../src/modules/catalogo/application/existen-cursos.js';
import { ErrorNoEncontrado } from '../../src/shared/errores-dominio.js';

test('listar cursos: ordenados por semestre y código, con una sola llamada al repositorio', async () => {
  const repositorio = crearRepositorioFalso();
  const { cursos } = await crearListarCursos({ repositorio })();
  assert.deepEqual(cursos.map((c) => c.codigo), ['IS-181', 'LE-181', 'IS-182', 'IS-281', 'IS-282', 'IS-286', 'IS-381']);
  assert.equal(repositorio.llamadas.length, 1);
  assert.equal(repositorio.llamadas[0].nombre, 'listarCursos');
});

test('listar cursos: conserva los prerrequisitos de cada curso', async () => {
  const { cursos } = await crearListarCursos({ repositorio: crearRepositorioFalso() })();
  assert.deepEqual(cursos.find((c) => c.codigo === 'IS-281').prerrequisitos, ['IS-182']);
  assert.deepEqual(cursos.find((c) => c.codigo === 'LE-181').prerrequisitos, []);
});

test('obtener curso: devuelve el curso y lo que desbloquea, ordenado', async () => {
  const resultado = await crearObtenerCurso({ repositorio: crearRepositorioFalso() })('IS-281');
  assert.equal(resultado.curso.codigo, 'IS-281');
  assert.deepEqual(resultado.desbloquea, ['IS-282', 'IS-286', 'IS-381']);
});

test('obtener curso: un curso sin dependientes desbloquea una lista vacía', async () => {
  const resultado = await crearObtenerCurso({ repositorio: crearRepositorioFalso() })('LE-181');
  assert.deepEqual(resultado.desbloquea, []);
});

test('obtener curso: código inexistente lanza ErrorNoEncontrado', async () => {
  const obtener = crearObtenerCurso({ repositorio: crearRepositorioFalso() });
  await assert.rejects(obtener('XX-999'), ErrorNoEncontrado);
});

test('obtener curso: código con formato inválido lanza ErrorNoEncontrado sin consultar', async () => {
  const repositorio = crearRepositorioFalso();
  const obtener = crearObtenerCurso({ repositorio });
  for (const codigo of ['is-281', 'IS281', "IS-281' OR 1=1", '']) {
    await assert.rejects(obtener(codigo), ErrorNoEncontrado, codigo);
  }
  assert.equal(repositorio.llamadas.length, 0);
});

test('listar requisitos: devuelve las 3 categorías', async () => {
  const { requisitos } = await crearListarRequisitos({ repositorio: crearRepositorioFalso() })();
  assert.deepEqual(requisitos, [
    { categoria: 'obligatorias', cantidad: 56, creditos: 202 },
    { categoria: 'electivas', cantidad: 3, creditos: 9 },
    { categoria: 'idioma', cantidad: 1, creditos: 6 },
  ]);
});

test('existen cursos: una sola llamada y solo los códigos que existen', async () => {
  const repositorio = crearRepositorioFalso();
  const existen = await crearExistenCursos({ repositorio })(['IS-281', 'XX-999', 'LE-181']);
  assert.deepEqual([...existen].sort(), ['IS-281', 'LE-181']);
  assert.equal(repositorio.llamadas.length, 1);
});

test('existen cursos: lista vacía no consulta', async () => {
  const repositorio = crearRepositorioFalso();
  assert.deepEqual(await crearExistenCursos({ repositorio })([]), []);
  assert.equal(repositorio.llamadas.length, 0);
});
