// Estados que se guardan en la cuenta. Pendiente no se guarda: es la ausencia de fila.
import { ErrorValidacion } from '../../../shared/errores-dominio.js';

export const ESTADOS = Object.freeze(['aprobado', 'desaprobado']);

export function validarEstado(estado) {
  if (!ESTADOS.includes(estado)) {
    throw new ErrorValidacion('El estado debe ser "aprobado" o "desaprobado".');
  }
  return estado;
}
