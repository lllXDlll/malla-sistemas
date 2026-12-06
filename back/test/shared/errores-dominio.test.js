import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ErrorDominio, ErrorValidacion, ErrorNoAutenticado, ErrorNoEncontrado,
  ErrorMetodoNoPermitido, ErrorConflicto, ErrorBloqueado,
} from '../../src/shared/errores-dominio.js';

test('cada error de dominio tiene su tipo y hereda de ErrorDominio', () => {
  const casos = [
    [new ErrorValidacion('x'), 'validacion'],
    [new ErrorNoAutenticado(), 'no_autenticado'],
    [new ErrorNoEncontrado('x'), 'no_encontrado'],
    [new ErrorMetodoNoPermitido(['GET']), 'metodo_no_permitido'],
    [new ErrorConflicto('x'), 'conflicto'],
    [new ErrorBloqueado('x'), 'bloqueado'],
  ];
  for (const [error, tipo] of casos) {
    assert.ok(error instanceof ErrorDominio);
    assert.ok(error instanceof Error);
    assert.equal(error.tipo, tipo);
    assert.equal(typeof error.message, 'string');
    assert.ok(error.message.length > 0);
  }
});

test('ErrorMetodoNoPermitido guarda los métodos permitidos', () => {
  assert.deepEqual(new ErrorMetodoNoPermitido(['GET', 'PUT']).permitidos, ['GET', 'PUT']);
});
