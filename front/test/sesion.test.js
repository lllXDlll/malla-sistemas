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

// Barra superior estable: mostrar() deja <html data-sesion> igual al estado real y lo recuerda.
import { crearBarraSesion } from '../public/js/ui/sesion.js';

function documentoFalso() {
  const el = () => ({ hidden: true, textContent: '', title: '', dataset: {}, disabled: false, addEventListener() {} });
  const nodos = { '[data-sesion-invitado]': el(), '[data-sesion-usuario]': el(), '[data-sesion-nombre]': el(), '[data-cerrar-sesion]': el() };
  return { nodos, documentElement: { dataset: {} }, querySelector: (s) => nodos[s] };
}

test('con sesión muestra el nombre, marca data-sesion="usuario" y recuerda solo lo que recibe', () => {
  const documento = documentoFalso();
  const guardados = [];
  const barra = crearBarraSesion({ documento, alCerrarSesion() {}, recuerdo: { guardar: (u) => guardados.push(u) } });
  barra.mostrar({ nombre: 'Ana', email: 'ana@x.pe' });
  assert.equal(documento.nodos['[data-sesion-invitado]'].hidden, true);
  assert.equal(documento.nodos['[data-sesion-usuario]'].hidden, false);
  assert.equal(documento.nodos['[data-sesion-nombre]'].textContent, 'Ana');
  assert.equal(documento.documentElement.dataset.sesion, 'usuario');
  assert.deepEqual(guardados, [{ nombre: 'Ana', email: 'ana@x.pe' }]);
});

test('sin sesión muestra "Iniciar sesión", marca data-sesion="invitado" y borra lo recordado', () => {
  const documento = documentoFalso();
  const guardados = [];
  const barra = crearBarraSesion({ documento, alCerrarSesion() {}, recuerdo: { guardar: (u) => guardados.push(u) } });
  barra.mostrar(null);
  assert.equal(documento.nodos['[data-sesion-invitado]'].hidden, false);
  assert.equal(documento.nodos['[data-sesion-usuario]'].hidden, true);
  assert.equal(documento.documentElement.dataset.sesion, 'invitado');
  assert.deepEqual(guardados, [null]);
});

test('sin recuerdo la barra funciona igual', () => {
  const documento = documentoFalso();
  crearBarraSesion({ documento, alCerrarSesion() {} }).mostrar({ nombre: 'Ana' });
  assert.equal(documento.documentElement.dataset.sesion, 'usuario');
});
