import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  estaBloqueado, registrarFallo, validarCredenciales, validarRegistro, vencimientoSesion,
} from '../../src/modules/cuentas/domain/politica.js';
import { ErrorValidacion } from '../../src/shared/errores-dominio.js';

const valido = { nombre: 'Ana', email: 'prueba-ana@correo.com', password: '12345678' };
const AHORA = new Date('2026-12-06T10:00:00.000Z');

test('registro válido: recorta el nombre y normaliza el correo', () => {
  assert.deepEqual(
    validarRegistro({ ...valido, nombre: '  Ana  ', email: ' Prueba-Ana@Correo.COM ' }),
    { nombre: 'Ana', email: 'prueba-ana@correo.com', password: '12345678' },
  );
});

test('nombre de 0 caracteres (o solo espacios) y de 101 caracteres se rechazan', () => {
  assert.throws(() => validarRegistro({ ...valido, nombre: '' }), ErrorValidacion);
  assert.throws(() => validarRegistro({ ...valido, nombre: '   ' }), ErrorValidacion);
  assert.throws(() => validarRegistro({ ...valido, nombre: 'a'.repeat(101) }), ErrorValidacion);
  assert.equal(validarRegistro({ ...valido, nombre: 'a'.repeat(100) }).nombre.length, 100);
});

test('contraseña de 7 caracteres se rechaza y de 8 se acepta', () => {
  assert.throws(() => validarRegistro({ ...valido, password: '1234567' }), ErrorValidacion);
  assert.equal(validarRegistro({ ...valido, password: '12345678' }).password, '12345678');
});

test('correo con formato inválido se rechaza; cualquier dominio válido se acepta (P10)', () => {
  for (const email of ['sin-arroba', 'a@b', '@correo.com', 'a b@c.com', undefined]) {
    assert.throws(() => validarRegistro({ ...valido, email }), ErrorValidacion);
  }
  assert.equal(validarRegistro({ ...valido, email: 'alguien@gmail.com' }).email, 'alguien@gmail.com');
});

test('credenciales de login: faltan email o password', () => {
  assert.throws(() => validarCredenciales({ password: 'x' }), ErrorValidacion);
  assert.throws(() => validarCredenciales({ email: 'a@b.c' }), ErrorValidacion);
  assert.deepEqual(validarCredenciales({ email: 'A@B.c', password: 'x' }), { email: 'a@b.c', password: 'x' });
});

test('4 fallos sin bloqueo; el quinto bloquea 15 minutos y vuelve el contador a 0', () => {
  let estado = { intentosFallidos: 0, bloqueadoHasta: null };
  for (let i = 1; i <= 4; i++) {
    estado = registrarFallo(estado.intentosFallidos, AHORA);
    assert.deepEqual(estado, { intentosFallidos: i, bloqueadoHasta: null });
  }
  estado = registrarFallo(estado.intentosFallidos, AHORA);
  assert.deepEqual(estado, { intentosFallidos: 0, bloqueadoHasta: '2026-12-06T10:15:00.000Z' });
});

test('estaBloqueado solo mientras bloqueado_hasta esté en el futuro', () => {
  assert.equal(estaBloqueado(null, AHORA), false);
  assert.equal(estaBloqueado('2026-12-06T10:15:00.000Z', AHORA), true);
  assert.equal(estaBloqueado('2026-12-06T10:00:00.000Z', AHORA), false);
  assert.equal(estaBloqueado('2026-12-06T09:59:59.000Z', AHORA), false);
});

test('la sesión vence a los 7 días', () => {
  assert.equal(vencimientoSesion(AHORA), '2026-12-13T10:00:00.000Z');
});
