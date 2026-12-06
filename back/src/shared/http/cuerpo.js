// Lee el cuerpo JSON de una petición. Si no es un objeto JSON, lanza ErrorValidacion (400).
import { ErrorValidacion } from '../errores-dominio.js';

export async function leerJson(request) {
  let datos;
  try {
    datos = await request.json();
  } catch {
    throw new ErrorValidacion('El cuerpo de la petición debe ser JSON.');
  }
  if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new ErrorValidacion('El cuerpo de la petición debe ser un objeto JSON.');
  }
  return datos;
}
