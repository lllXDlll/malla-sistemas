import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cookieSesion, cookieSesionVencida, leerCookie } from '../../src/shared/http/cookies.js';

const conCookie = (valor) => new Request('https://back.example/api/me', { headers: valor ? { Cookie: valor } : {} });

test('cookieSesion lleva exactamente los atributos de docs/04', () => {
  assert.equal(cookieSesion('abc'), 'sesion=abc; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800');
});

test('cookieSesionVencida vacía la cookie con duración 0', () => {
  assert.equal(cookieSesionVencida(), 'sesion=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
});

test('leerCookie encuentra la cookie entre varias', () => {
  assert.equal(leerCookie(conCookie('otra=1; sesion=tok-en_1; tema=oscuro'), 'sesion'), 'tok-en_1');
});

test('leerCookie devuelve null sin cabecera, sin la cookie o con valor vacío', () => {
  assert.equal(leerCookie(conCookie(), 'sesion'), null);
  assert.equal(leerCookie(conCookie('otra=1'), 'sesion'), null);
  assert.equal(leerCookie(conCookie('sesion='), 'sesion'), null);
  assert.equal(leerCookie(conCookie('xsesion=1'), 'sesion'), null);
});
