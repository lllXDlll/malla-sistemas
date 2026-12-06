// Rutas HTTP de cuentas (docs/04-API.md, sección Cuentas).
import { json, sinContenido } from '../../../shared/http/respuestas.js';
import { cookieSesion, cookieSesionVencida, leerCookie, NOMBRE_COOKIE_SESION } from '../../../shared/http/cookies.js';
import { leerJson } from '../../../shared/http/cuerpo.js';

const conSesion = (cuerpo, token, status) => json(cuerpo, status, { 'Set-Cookie': cookieSesion(token) });

export function crearRutas({ registrarUsuario, iniciarSesion, cerrarSesion, obtenerUsuarioDeSesion }) {
  return [
    {
      metodo: 'POST',
      patron: '/api/registro',
      manejador: async (request) => {
        const datos = await leerJson(request);
        const { usuario, token } = await registrarUsuario(datos, { ip: request.headers.get('CF-Connecting-IP') });
        return conSesion({ usuario }, token, 201);
      },
    },
    {
      metodo: 'POST',
      patron: '/api/login',
      manejador: async (request) => {
        const { usuario, token } = await iniciarSesion(await leerJson(request));
        return conSesion({ usuario }, token, 200);
      },
    },
    {
      metodo: 'POST',
      patron: '/api/logout',
      manejador: async (request) => {
        await cerrarSesion(leerCookie(request, NOMBRE_COOKIE_SESION));
        return sinContenido({ 'Set-Cookie': cookieSesionVencida() });
      },
    },
    {
      metodo: 'GET',
      patron: '/api/me',
      manejador: async (request) => {
        const { nombre, email } = await obtenerUsuarioDeSesion(leerCookie(request, NOMBRE_COOKIE_SESION));
        return json({ usuario: { nombre, email } });
      },
    },
  ];
}
