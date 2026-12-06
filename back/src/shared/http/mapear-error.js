// Traduce errores de dominio a respuestas HTTP. Cualquier otro error es un 500 genérico.
import { ErrorDominio } from '../errores-dominio.js';
import { errorJson } from './respuestas.js';

const STATUS_POR_TIPO = {
  validacion: 400,
  no_autenticado: 401,
  no_encontrado: 404,
  metodo_no_permitido: 405,
  conflicto: 409,
  bloqueado: 429,
};

export const MENSAJE_ERROR_INTERNO = 'Ocurrió un error. Intenta de nuevo.';

export function mapearError(error) {
  if (error instanceof ErrorDominio && STATUS_POR_TIPO[error.tipo]) {
    const cabeceras = error.tipo === 'metodo_no_permitido' ? { Allow: error.permitidos.join(', ') } : {};
    return errorJson(STATUS_POR_TIPO[error.tipo], error.tipo, error.message, cabeceras);
  }
  console.error('Error interno:', error);
  return errorJson(500, 'error_interno', MENSAJE_ERROR_INTERNO);
}
