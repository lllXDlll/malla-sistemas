import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pestanaPorTecla, textoError } from '../public/js/ui/acceso.js';
import { ErrorApi } from '../public/js/infraestructura/api-cliente.js';

test('textoError muestra el mensaje de la API y uno genérico para errores inesperados', () => {
  assert.equal(textoError(new ErrorApi(401, 'no_autenticado', 'Correo o contraseña incorrectos')), 'Correo o contraseña incorrectos');
  assert.equal(textoError(new ErrorApi(429, 'bloqueado', 'Cuenta bloqueada por 15 minutos')), 'Cuenta bloqueada por 15 minutos');
  assert.equal(textoError(new ErrorApi(0, 'red', 'No se pudo conectar con el servidor.')), 'No se pudo conectar con el servidor.');
  assert.equal(textoError(new TypeError('x is undefined')), 'Ocurrió un error. Intenta de nuevo.');
  assert.equal(textoError(undefined), 'Ocurrió un error. Intenta de nuevo.');
});

test('pestanaPorTecla: flechas dan la vuelta; Inicio y Fin; otras teclas no cambian', () => {
  assert.equal(pestanaPorTecla('login', 'ArrowRight'), 'registro');
  assert.equal(pestanaPorTecla('registro', 'ArrowRight'), 'login');
  assert.equal(pestanaPorTecla('login', 'ArrowLeft'), 'registro');
  assert.equal(pestanaPorTecla('registro', 'Home'), 'login');
  assert.equal(pestanaPorTecla('login', 'End'), 'registro');
  assert.equal(pestanaPorTecla('login', 'Enter'), null);
});
