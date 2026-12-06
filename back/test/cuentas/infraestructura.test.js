import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearTokens } from '../../src/modules/cuentas/infrastructure/tokens.js';
import { crearVerificadorTurnstile } from '../../src/modules/cuentas/infrastructure/verificador-turnstile.js';
import { crearRepositorioUsuariosD1 } from '../../src/modules/cuentas/infrastructure/repositorio-usuarios-d1.js';

// D1 falso: registra SQL y parámetros; cada sentencia responde con lo configurado (fila o error).
function crearD1Falso(respuestas = []) {
  const consultas = [];
  return {
    consultas,
    prepare(sql) {
      const consulta = { sql, params: [] };
      consultas.push(consulta);
      const respuesta = respuestas.shift();
      const resolver = async (valor) => {
        if (respuesta instanceof Error) throw respuesta;
        return valor;
      };
      return {
        bind(...params) { consulta.params = params; return this; },
        first: () => resolver(respuesta ?? null),
        run: () => resolver({ success: true }),
        all: () => resolver({ results: respuesta ?? [] }),
      };
    },
  };
}

test('el token tiene 32 bytes en base64url y la huella es SHA-256 en hex', async () => {
  const tokens = crearTokens();
  const token = tokens.generar();
  assert.match(token, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(token, tokens.generar());
  assert.equal(await tokens.huella('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.match(tokens.nuevoId(), /^[0-9a-f-]{36}$/);
});

test('Turnstile: envía secreto, token e IP y acepta solo success true', async () => {
  const llamadas = [];
  const fetchFalso = async (url, opciones) => {
    llamadas.push({ url, cuerpo: Object.fromEntries(opciones.body) });
    return new Response(JSON.stringify({ success: true }));
  };
  const verificador = crearVerificadorTurnstile({ secreto: 'sec', fetch: fetchFalso });
  assert.equal(await verificador.verificar('tok', '1.2.3.4'), true);
  assert.equal(llamadas[0].url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.deepEqual(llamadas[0].cuerpo, { secret: 'sec', response: 'tok', remoteip: '1.2.3.4' });
});

test('Turnstile: success false, error HTTP, error de red, sin token o sin secreto cuentan como rechazo', async () => {
  const con = (fetchImpl, secreto = 'sec') => crearVerificadorTurnstile({ secreto, fetch: fetchImpl });
  assert.equal(await con(async () => new Response('{"success":false}')).verificar('t'), false);
  assert.equal(await con(async () => new Response('x', { status: 500 })).verificar('t'), false);
  assert.equal(await con(async () => { throw new Error('red'); }).verificar('t'), false);
  let llamado = false;
  const espia = async () => { llamado = true; return new Response('{"success":true}'); };
  assert.equal(await con(espia).verificar(''), false);
  assert.equal(await con(espia, null).verificar('t'), false);
  assert.equal(llamado, false);
});

test('repositorio: consultas con parámetros enlazados, sin valores en el SQL', async () => {
  const db = crearD1Falso([
    { id: 'u1', nombre: 'Ana', email: 'a@b.c', password_hash: 'h', password_salt: 's', intentos_fallidos: 2, bloqueado_hasta: null },
    undefined, undefined, undefined,
    { id: 'u1', nombre: 'Ana', email: 'a@b.c' },
    undefined,
  ]);
  const repo = crearRepositorioUsuariosD1(db);
  assert.deepEqual(await repo.buscarPorEmail('a@b.c'), {
    id: 'u1', nombre: 'Ana', email: 'a@b.c', passwordHash: 'h', passwordSalt: 's', intentosFallidos: 2, bloqueadoHasta: null,
  });
  assert.equal(await repo.crearUsuario({ id: 'u2', nombre: 'Bea', email: 'b@b.c', passwordHash: 'h', passwordSalt: 's' }), true);
  await repo.actualizarIntentos('u1', { intentosFallidos: 3, bloqueadoHasta: null });
  await repo.crearSesion({ tokenHash: 'th', usuarioId: 'u1', expiraEn: '2026-12-13T00:00:00.000Z' });
  assert.deepEqual(await repo.buscarUsuarioDeSesion('th', '2026-12-06T00:00:00.000Z'), { id: 'u1', nombre: 'Ana', email: 'a@b.c' });
  await repo.borrarSesion('th');

  const valores = ['a@b.c', 'u2', 'b@b.c', 'th', 'u1', '2026-12-13T00:00:00.000Z'];
  for (const { sql } of db.consultas) {
    for (const valor of valores) assert.ok(!sql.includes(valor), `SQL con valor concatenado: ${sql}`);
  }
  assert.deepEqual(db.consultas.map((c) => c.params), [
    ['a@b.c'],
    ['u2', 'Bea', 'b@b.c', 'h', 's'],
    [3, null, 'u1'],
    ['th', 'u1', '2026-12-13T00:00:00.000Z'],
    ['th', '2026-12-06T00:00:00.000Z'],
    ['th'],
  ]);
  assert.match(db.consultas[4].sql, /expira_en > \?/);
});

test('repositorio: correo repetido devuelve false; otro error se propaga', async () => {
  const repetido = crearRepositorioUsuariosD1(crearD1Falso([new Error('D1_ERROR: UNIQUE constraint failed: usuarios.email: SQLITE_CONSTRAINT')]));
  assert.equal(await repetido.crearUsuario({ id: 'x', nombre: 'A', email: 'a@b.c', passwordHash: 'h', passwordSalt: 's' }), false);
  const roto = crearRepositorioUsuariosD1(crearD1Falso([new Error('otra cosa')]));
  await assert.rejects(roto.crearUsuario({ id: 'x', nombre: 'A', email: 'a@b.c', passwordHash: 'h', passwordSalt: 's' }), /otra cosa/);
  assert.equal(await crearRepositorioUsuariosD1(crearD1Falso()).buscarPorEmail('z@z.z'), null);
});
