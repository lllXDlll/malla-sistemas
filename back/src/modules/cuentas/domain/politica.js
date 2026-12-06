// Reglas de cuentas (docs/04-API.md, sección Cuentas). Funciones puras: sin env, crypto ni D1.
import { ErrorValidacion } from '../../../shared/errores-dominio.js';

export const LARGO_MAXIMO_NOMBRE = 100;
export const LARGO_MINIMO_PASSWORD = 8;
export const MAXIMO_INTENTOS = 5;
export const MINUTOS_BLOQUEO = 15;
export const DIAS_SESION = 7;

export const MENSAJE_CREDENCIALES = 'Correo o contraseña incorrectos';
export const MENSAJE_BLOQUEO = 'Cuenta bloqueada por 15 minutos';
export const MENSAJE_CORREO_REPETIDO = 'Ya hay una cuenta con este correo';
export const MENSAJE_TURNSTILE = 'No pudimos verificar que no eres un robot';

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizarCorreo(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function validarNombre(nombre) {
  const limpio = typeof nombre === 'string' ? nombre.trim() : '';
  if (limpio.length < 1 || limpio.length > LARGO_MAXIMO_NOMBRE) {
    throw new ErrorValidacion(`El nombre debe tener entre 1 y ${LARGO_MAXIMO_NOMBRE} caracteres.`);
  }
  return limpio;
}

export function validarCorreo(email) {
  const normalizado = normalizarCorreo(email);
  if (normalizado.length > 254 || !FORMATO_CORREO.test(normalizado)) {
    throw new ErrorValidacion('Escribe un correo válido.');
  }
  return normalizado;
}

export function validarPassword(password) {
  if (typeof password !== 'string' || password.length < LARGO_MINIMO_PASSWORD) {
    throw new ErrorValidacion(`La contraseña debe tener al menos ${LARGO_MINIMO_PASSWORD} caracteres.`);
  }
  return password;
}

// Datos del registro ya validados y normalizados.
export function validarRegistro({ nombre, email, password } = {}) {
  return { nombre: validarNombre(nombre), email: validarCorreo(email), password: validarPassword(password) };
}

// Datos del login: solo se exige que existan; la comprobación real es contra la cuenta.
export function validarCredenciales({ email, password } = {}) {
  if (typeof email !== 'string' || email.trim() === '' || typeof password !== 'string' || password === '') {
    throw new ErrorValidacion('Escribe tu correo y tu contraseña.');
  }
  return { email: normalizarCorreo(email), password };
}

export function estaBloqueado(bloqueadoHasta, ahora) {
  return Boolean(bloqueadoHasta) && new Date(bloqueadoHasta).getTime() > ahora.getTime();
}

// Un intento fallido más. Al quinto, la cuenta se bloquea 15 minutos y el contador vuelve a 0.
export function registrarFallo(intentosFallidos, ahora) {
  const intentos = (intentosFallidos ?? 0) + 1;
  if (intentos >= MAXIMO_INTENTOS) {
    return {
      intentosFallidos: 0,
      bloqueadoHasta: new Date(ahora.getTime() + MINUTOS_BLOQUEO * 60_000).toISOString(),
    };
  }
  return { intentosFallidos: intentos, bloqueadoHasta: null };
}

export function vencimientoSesion(ahora) {
  return new Date(ahora.getTime() + DIAS_SESION * 86_400_000).toISOString();
}
