// Cookies de la API (docs/04-API.md, "Cookie de sesión"). Sin reglas de negocio.

export const NOMBRE_COOKIE_SESION = 'sesion';
export const DURACION_SESION_SEGUNDOS = 604800; // 7 días
const ATRIBUTOS = 'HttpOnly; Secure; SameSite=Lax; Path=/';

export function leerCookie(request, nombre) {
  const cabecera = request.headers.get('Cookie');
  if (!cabecera) return null;
  for (const parte of cabecera.split(';')) {
    const igual = parte.indexOf('=');
    if (igual === -1) continue;
    if (parte.slice(0, igual).trim() === nombre) {
      const valor = parte.slice(igual + 1).trim();
      return valor === '' ? null : valor;
    }
  }
  return null;
}

export function cookieSesion(token) {
  return `${NOMBRE_COOKIE_SESION}=${token}; ${ATRIBUTOS}; Max-Age=${DURACION_SESION_SEGUNDOS}`;
}

export function cookieSesionVencida() {
  return `${NOMBRE_COOKIE_SESION}=; ${ATRIBUTOS}; Max-Age=0`;
}
