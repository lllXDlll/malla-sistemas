import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearApiCliente, ErrorApi } from '../../public/js/infraestructura/api-cliente.js';
import { crearCuentasApi } from '../../public/js/infraestructura/cuentas-api.js';
import { crearProgresoRemoto } from '../../public/js/infraestructura/progreso-remoto.js';

// fetch falso que responde según "MÉTODO ruta" y anota las llamadas.
function crearFetch(respuestas) {
  const llamadas = [];
  const fn = async (ruta, opciones = {}) => {
    const clave = `${opciones.method ?? 'GET'} ${ruta}`;
    llamadas.push({ clave, cuerpo: opciones.body === undefined ? undefined : JSON.parse(opciones.body) });
    const r = respuestas[clave];
    if (!r) throw new Error(`sin respuesta para ${clave}`);
    return typeof r === 'function' ? r() : r.clone();
  };
  fn.llamadas = llamadas;
  return fn;
}
const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status });
const error = (status, codigo, mensaje) => json({ error: { codigo, mensaje } }, status);
const ANA = { nombre: 'Ana', email: 'prueba-ana@correo.com' };

test('usuarioActual: usuario con 200, null con 401; otros errores se propagan', async () => {
  const con = (r) => crearCuentasApi(crearApiCliente({ fetch: crearFetch({ 'GET /api/me': r }) }));
  assert.deepEqual(await con(json({ usuario: ANA })).usuarioActual(), ANA);
  assert.equal(await con(error(401, 'no_autenticado', 'x')).usuarioActual(), null);
  await assert.rejects(con(error(500, 'error_interno', 'x')).usuarioActual(), ErrorApi);
});

test('registrar, iniciarSesion y cerrarSesion usan las rutas y cuerpos de docs/04', async () => {
  const fetch = crearFetch({
    'POST /api/registro': json({ usuario: ANA }, 201),
    'POST /api/login': json({ usuario: ANA }),
    'POST /api/logout': () => new Response(null, { status: 204 }),
  });
  const cuentas = crearCuentasApi(crearApiCliente({ fetch }));
  assert.deepEqual(await cuentas.registrar({ nombre: 'Ana', email: ANA.email, password: 'secreto123', turnstileToken: 't' }), ANA);
  assert.deepEqual(await cuentas.iniciarSesion({ email: ANA.email, password: 'secreto123' }), ANA);
  await cuentas.cerrarSesion();
  assert.deepEqual(fetch.llamadas, [
    { clave: 'POST /api/registro', cuerpo: { nombre: 'Ana', email: ANA.email, password: 'secreto123', turnstileToken: 't' } },
    { clave: 'POST /api/login', cuerpo: { email: ANA.email, password: 'secreto123' } },
    { clave: 'POST /api/logout', cuerpo: undefined },
  ]);
});

test('iniciarSesion propaga el mensaje de la API (401 y 429)', async () => {
  const con = (r) => crearCuentasApi(crearApiCliente({ fetch: crearFetch({ 'POST /api/login': r }) }));
  await assert.rejects(con(error(401, 'no_autenticado', 'Correo o contraseña incorrectos')).iniciarSesion({ email: 'a', password: 'b' }),
    (e) => e.message === 'Correo o contraseña incorrectos');
  await assert.rejects(con(error(429, 'bloqueado', 'Cuenta bloqueada por 15 minutos')).iniciarSesion({ email: 'a', password: 'b' }),
    (e) => e.status === 429 && e.message === 'Cuenta bloqueada por 15 minutos');
});

test('progreso remoto: listar convierte a diccionario; guardar hace PUT y quitar DELETE', async () => {
  const fetch = crearFetch({
    'GET /api/progreso': json({ progreso: [
      { codigo: 'IS-181', estado: 'aprobado', actualizadoEn: 'f' },
      { codigo: 'FI-181', estado: 'desaprobado', actualizadoEn: 'f' },
    ] }),
    'PUT /api/progreso/IS-281': json({ codigo: 'IS-281', estado: 'aprobado', actualizadoEn: 'f' }),
    'DELETE /api/progreso/IS-281': () => new Response(null, { status: 204 }),
  });
  const progreso = crearProgresoRemoto(crearApiCliente({ fetch }));
  assert.deepEqual(await progreso.listar(), { 'IS-181': 'aprobado', 'FI-181': 'desaprobado' });
  await progreso.guardar('IS-281', 'aprobado');
  await progreso.quitar('IS-281');
  assert.deepEqual(fetch.llamadas.slice(1), [
    { clave: 'PUT /api/progreso/IS-281', cuerpo: { estado: 'aprobado' } },
    { clave: 'DELETE /api/progreso/IS-281', cuerpo: undefined },
  ]);
});

test('progreso remoto: un error de la API o de red se propaga', async () => {
  const con = (r) => crearProgresoRemoto(crearApiCliente({ fetch: crearFetch({ 'PUT /api/progreso/IS-281': r }) }));
  await assert.rejects(con(error(401, 'no_autenticado', 'x')).guardar('IS-281', 'aprobado'), (e) => e.status === 401);
  await assert.rejects(con(() => { throw new Error('sin red'); }).guardar('IS-281', 'aprobado'), (e) => e.codigo === 'red');
});

test('progreso remoto: importar hace POST /api/progreso/importar con { progreso } y devuelve la respuesta', async () => {
  const fetch = crearFetch({ 'POST /api/progreso/importar': json({ agregados: 1, ignorados: [] }) });
  const progreso = crearProgresoRemoto(crearApiCliente({ fetch }));
  const filas = [{ codigo: 'MA-181', estado: 'aprobado' }];
  assert.deepEqual(await progreso.importar(filas), { agregados: 1, ignorados: [] });
  assert.deepEqual(fetch.llamadas, [{ clave: 'POST /api/progreso/importar', cuerpo: { progreso: filas } }]);
  const falla = crearProgresoRemoto(crearApiCliente({ fetch: crearFetch({ 'POST /api/progreso/importar': error(500, 'error_interno', 'x') }) }));
  await assert.rejects(falla.importar(filas), (e) => e.status === 500);
});
