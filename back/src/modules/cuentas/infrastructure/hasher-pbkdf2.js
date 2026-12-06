// Hash de contraseñas con PBKDF2-SHA256 (crypto.subtle), sal aleatoria de 16 bytes por usuario.
// ITERACIONES: ver docs/07-PENDIENTES.md P07 y la medición en docs/PROGRESO.md.

export const ITERACIONES = 100000;
const BITS = 256;
const BYTES_SAL = 16;

const codificador = new TextEncoder();

function aBase64(bytes) {
  let texto = '';
  for (const byte of bytes) texto += String.fromCharCode(byte);
  return btoa(texto);
}

function deBase64(texto) {
  const binario = atob(texto);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

// Compara recorriendo siempre todos los bytes, sin salir antes.
export function igualesEnTiempoConstante(a, b) {
  let diferencia = a.length ^ b.length;
  const largo = Math.max(a.length, b.length);
  for (let i = 0; i < largo; i++) diferencia |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diferencia === 0;
}

async function derivarBytes(password, sal, iteraciones) {
  const clave = await crypto.subtle.importKey('raw', codificador.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteraciones }, clave, BITS);
  return new Uint8Array(bits);
}

// Sal fija para el hash simulado de un correo inexistente (iguala el tiempo de respuesta).
const SAL_SIMULADA = new Uint8Array(BYTES_SAL);

export function crearHasherPbkdf2({ iteraciones = ITERACIONES } = {}) {
  return {
    async derivar(password) {
      const sal = crypto.getRandomValues(new Uint8Array(BYTES_SAL));
      const hash = await derivarBytes(password, sal, iteraciones);
      return { hash: aBase64(hash), sal: aBase64(sal) };
    },

    async verificar(password, salBase64, hashBase64) {
      const calculado = await derivarBytes(password, deBase64(salBase64), iteraciones);
      return igualesEnTiempoConstante(calculado, deBase64(hashBase64));
    },

    async simular(password) {
      await derivarBytes(password, SAL_SIMULADA, iteraciones);
      return false;
    },
  };
}
