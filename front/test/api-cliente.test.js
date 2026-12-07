import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearApiCliente, ErrorApi } from '../public/js/infraestructura/api-cliente.js';

function fetchFalso(respuesta) {
  const llamadas = [];
  const fn = async (ruta, opciones) => {
    llamadas.push({ ruta, opciones });
    if (respuesta instanceof Error) throw respuesta;
    return respuesta;
  };
  fn.llamadas = llamadas;
  return fn;
}

const jsonResp = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } });

test('obtenerJson devuelve el cuerpo de una respuesta exitosa y usa la ruta relativa', async () => {
  const fetch = fetchFalso(jsonResp({ cursos: [] }));
  const cliente = crearApiCliente({ fetch });
  assert.deepEqual(await cliente.obtenerJson('/api/cursos'), { cursos: [] });
  assert.equal(fetch.llamadas[0].ruta, '/api/cursos');
  assert.equal(fetch.llamadas[0].opciones.headers.Accept, 'application/json');
});

test('un error JSON de la API se convierte en ErrorApi con status, codigo y mensaje', async () => {
  const cliente = crearApiCliente({ fetch: fetchFalso(jsonResp({ error: { codigo: 'no_encontrado', mensaje: 'El curso XX-999 no existe.' } }, 404)) });
  await assert.rejects(cliente.obtenerJson('/api/cursos/XX-999'), (error) => {
    assert.ok(error instanceof ErrorApi);
    assert.equal(error.status, 404);
    assert.equal(error.codigo, 'no_encontrado');
    assert.equal(error.message, 'El curso XX-999 no existe.');
    return true;
  });
});

test('un error sin cuerpo JSON también se convierte en ErrorApi', async () => {
  const cliente = crearApiCliente({ fetch: fetchFalso(new Response('Bad gateway', { status: 502 })) });
  await assert.rejects(cliente.obtenerJson('/api/cursos'), (error) => {
    assert.ok(error instanceof ErrorApi);
    assert.equal(error.status, 502);
    assert.equal(error.codigo, 'error_interno');
    return true;
  });
});

test('un fallo de red se convierte en ErrorApi con status 0', async () => {
  const cliente = crearApiCliente({ fetch: fetchFalso(new TypeError('Failed to fetch')) });
  await assert.rejects(cliente.obtenerJson('/api/cursos'), (error) => {
    assert.ok(error instanceof ErrorApi);
    assert.equal(error.status, 0);
    assert.equal(error.codigo, 'red');
    return true;
  });
});

test('enviarJson manda método, JSON y credenciales same-origin; 204 devuelve null', async () => {
  const fetch = fetchFalso(new Response(null, { status: 204 }));
  const cliente = crearApiCliente({ fetch });
  assert.equal(await cliente.enviarJson('PUT', '/api/progreso/IS-281', { estado: 'aprobado' }), null);
  const { ruta, opciones } = fetch.llamadas[0];
  assert.equal(ruta, '/api/progreso/IS-281');
  assert.equal(opciones.method, 'PUT');
  assert.equal(opciones.credentials, 'same-origin');
  assert.equal(opciones.headers['Content-Type'], 'application/json');
  assert.equal(opciones.body, '{"estado":"aprobado"}');
});

test('enviarJson sin cuerpo no manda Content-Type; los errores se traducen igual', async () => {
  const fetch = fetchFalso(jsonResp({ error: { codigo: 'no_autenticado', mensaje: 'Debes iniciar sesión.' } }, 401));
  await assert.rejects(crearApiCliente({ fetch }).enviarJson('POST', '/api/logout'), (error) => {
    assert.ok(error instanceof ErrorApi);
    assert.equal(error.status, 401);
    assert.equal(error.codigo, 'no_autenticado');
    return true;
  });
  assert.equal(fetch.llamadas[0].opciones.body, undefined);
  assert.equal(fetch.llamadas[0].opciones.headers['Content-Type'], undefined);
  await assert.rejects(crearApiCliente({ fetch: fetchFalso(new Error('red')) }).enviarJson('POST', '/api/login', {}),
    (error) => error.codigo === 'red' && error.status === 0);
});
