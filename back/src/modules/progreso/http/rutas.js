// Rutas HTTP de progreso (docs/04-API.md, sección Progreso). El usuario sale siempre de la sesión
// (módulo cuentas) y se resuelve antes de leer el cuerpo: sin sesión es 401 aunque el cuerpo sea inválido.
import { json, sinContenido } from '../../../shared/http/respuestas.js';
import { leerJson } from '../../../shared/http/cuerpo.js';

export function crearRutas({ cuentas, listarProgreso, guardarEstado, quitarEstado, importarProgreso }) {
  return [
    {
      metodo: 'GET',
      patron: '/api/progreso',
      manejador: async (request) => {
        const usuario = await cuentas.usuarioDeSesion(request);
        return json(await listarProgreso(usuario.id));
      },
    },
    {
      metodo: 'POST',
      patron: '/api/progreso/importar',
      manejador: async (request) => {
        const usuario = await cuentas.usuarioDeSesion(request);
        const { progreso } = await leerJson(request);
        return json(await importarProgreso({ usuarioId: usuario.id, progreso }));
      },
    },
    {
      metodo: 'PUT',
      patron: '/api/progreso/:codigo',
      manejador: async (request, { parametros }) => {
        const usuario = await cuentas.usuarioDeSesion(request);
        const { estado } = await leerJson(request);
        return json(await guardarEstado({ usuarioId: usuario.id, codigo: parametros.codigo, estado }));
      },
    },
    {
      metodo: 'DELETE',
      patron: '/api/progreso/:codigo',
      manejador: async (request, { parametros }) => {
        const usuario = await cuentas.usuarioDeSesion(request);
        await quitarEstado({ usuarioId: usuario.id, codigo: parametros.codigo });
        return sinContenido();
      },
    },
  ];
}
