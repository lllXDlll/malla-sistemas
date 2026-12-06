// Router de la API: rutas con parámetros (:nombre), 404 si no existe la ruta,
// 405 con Allow si existe pero no admite el método. Los errores se traducen con mapearError.
import { ErrorMetodoNoPermitido, ErrorNoEncontrado } from '../errores-dominio.js';
import { mapearError } from './mapear-error.js';

function compilar(patron) {
  const nombres = [];
  const fuente = patron
    .split('/')
    .map((parte) => {
      if (parte.startsWith(':')) {
        nombres.push(parte.slice(1));
        return '([^/]+)';
      }
      return parte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return { regex: new RegExp(`^${fuente}$`), nombres };
}

export function crearRouter(rutas) {
  const compiladas = rutas.map((ruta) => ({ ...ruta, ...compilar(ruta.patron) }));

  return async function enrutar(request, contexto = {}) {
    try {
      const { pathname } = new URL(request.url);
      const coincidencias = [];
      for (const ruta of compiladas) {
        const encontrado = ruta.regex.exec(pathname);
        if (encontrado) coincidencias.push({ ruta, encontrado });
      }
      if (coincidencias.length === 0) {
        throw new ErrorNoEncontrado('La ruta no existe.');
      }
      const elegida = coincidencias.find(({ ruta }) => ruta.metodo === request.method);
      if (!elegida) {
        const permitidos = [...new Set(coincidencias.map(({ ruta }) => ruta.metodo))].sort();
        throw new ErrorMetodoNoPermitido(permitidos);
      }
      const parametros = {};
      elegida.ruta.nombres.forEach((nombre, i) => {
        parametros[nombre] = decodeURIComponent(elegida.encontrado[i + 1]);
      });
      return await elegida.ruta.manejador(request, { ...contexto, parametros });
    } catch (error) {
      return mapearError(error);
    }
  };
}
