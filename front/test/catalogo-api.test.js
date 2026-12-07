import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCatalogoApi } from '../public/js/infraestructura/catalogo-api.js';

function clienteFalso(respuestas) {
  const rutas = [];
  return {
    rutas,
    async obtenerJson(ruta) {
      rutas.push(ruta);
      return respuestas[ruta];
    },
  };
}

test('listarCursos pide /api/cursos y devuelve la lista', async () => {
  const cliente = clienteFalso({ '/api/cursos': { cursos: [{ codigo: 'LE-181' }] } });
  assert.deepEqual(await crearCatalogoApi(cliente).listarCursos(), [{ codigo: 'LE-181' }]);
  assert.deepEqual(cliente.rutas, ['/api/cursos']);
});

test('obtenerCurso pide /api/cursos/:codigo codificado y devuelve curso y desbloquea', async () => {
  const cuerpo = { curso: { codigo: 'IS-281' }, desbloquea: ['IS-282', 'IS-286', 'IS-381'] };
  const cliente = clienteFalso({ '/api/cursos/IS-281': cuerpo });
  assert.deepEqual(await crearCatalogoApi(cliente).obtenerCurso('IS-281'), cuerpo);
  const otro = clienteFalso({});
  await crearCatalogoApi(otro).obtenerCurso('A/B C');
  assert.deepEqual(otro.rutas, ['/api/cursos/A%2FB%20C']);
});

test('listarRequisitos pide /api/requisitos y devuelve las 3 filas', async () => {
  const requisitos = [
    { categoria: 'obligatorias', cantidad: 56, creditos: 202 },
    { categoria: 'electivas', cantidad: 3, creditos: 9 },
    { categoria: 'idioma', cantidad: 1, creditos: 6 },
  ];
  const cliente = clienteFalso({ '/api/requisitos': { requisitos } });
  assert.deepEqual(await crearCatalogoApi(cliente).listarRequisitos(), requisitos);
  assert.deepEqual(cliente.rutas, ['/api/requisitos']);
});
