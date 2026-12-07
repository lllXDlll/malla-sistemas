import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeGuardado } from '../public/js/ui/sesion.js';
import { ErrorApi } from '../public/js/infraestructura/api-cliente.js';

test('un 401 al guardar avisa que la sesión terminó, con enlace a acceso.html', () => {
  assert.deepEqual(avisoDeGuardado(new ErrorApi(401, 'no_autenticado', 'Debes iniciar sesión.')),
    { texto: 'Tu sesión terminó. Inicia sesión otra vez.', enlaceAcceso: true });
});

test('cualquier otro fallo da el aviso genérico, sin enlace', () => {
  for (const error of [new ErrorApi(0, 'red', 'x'), new ErrorApi(500, 'error_interno', 'x'), new Error('x')]) {
    assert.deepEqual(avisoDeGuardado(error), { texto: 'No se pudo guardar el cambio. Intenta de nuevo.', enlaceAcceso: false });
  }
});
