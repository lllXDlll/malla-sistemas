import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { mapearError } from '../../src/shared/http/mapear-error.js';
import {
  ErrorValidacion, ErrorNoAutenticado, ErrorNoEncontrado,
  ErrorMetodoNoPermitido, ErrorConflicto, ErrorBloqueado,
} from '../../src/shared/errores-dominio.js';

test('traduce cada error de dominio a su código HTTP y error.codigo', async () => {
  const casos = [
    [new ErrorValidacion('Dato inválido.'), 400, 'validacion'],
    [new ErrorNoAutenticado(), 401, 'no_autenticado'],
    [new ErrorNoEncontrado('No existe.'), 404, 'no_encontrado'],
    [new ErrorMetodoNoPermitido(['GET']), 405, 'metodo_no_permitido'],
    [new ErrorConflicto('Ya existe.'), 409, 'conflicto'],
    [new ErrorBloqueado('Espera.'), 429, 'bloqueado'],
  ];
  for (const [error, status, codigo] of casos) {
    const respuesta = mapearError(error);
    assert.equal(respuesta.status, status);
    assert.match(respuesta.headers.get('Content-Type'), /application\/json/);
    const cuerpo = await respuesta.json();
    assert.equal(cuerpo.error.codigo, codigo);
    assert.equal(cuerpo.error.mensaje, error.message);
  }
});

test('el 405 lleva la cabecera Allow', () => {
  const respuesta = mapearError(new ErrorMetodoNoPermitido(['GET', 'PUT']));
  assert.equal(respuesta.headers.get('Allow'), 'GET, PUT');
});

test('un error desconocido da 500 genérico y el detalle va a console.error', async (t) => {
  const consola = t.mock.method(console, 'error', () => {});
  const respuesta = mapearError(new Error('D1_ERROR: no such table: cursos'));
  assert.equal(respuesta.status, 500);
  const cuerpo = await respuesta.json();
  assert.deepEqual(cuerpo, { error: { codigo: 'error_interno', mensaje: 'Ocurrió un error. Intenta de nuevo.' } });
  assert.equal(consola.mock.callCount(), 1);
  assert.match(String(consola.mock.calls[0].arguments.map(String)), /no such table/);
});
