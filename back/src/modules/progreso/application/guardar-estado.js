// Caso de uso: guardar el estado de un curso en la cuenta (HU19). Valida el estado (400),
// confirma el curso con el catálogo (404) e inserta o actualiza la fila.
import { ErrorNoEncontrado } from '../../../shared/errores-dominio.js';
import { validarEstado } from '../domain/estado.js';

export function crearGuardarEstado({ repositorio, catalogo, reloj }) {
  return async function guardarEstado({ usuarioId, codigo, estado }) {
    validarEstado(estado);
    if (!(await catalogo.existeCurso(codigo))) {
      throw new ErrorNoEncontrado(`No existe el curso ${codigo}.`);
    }
    const actualizadoEn = reloj.ahora().toISOString();
    await repositorio.guardar({ usuarioId, codigo, estado, actualizadoEn });
    return { codigo, estado, actualizadoEn };
  };
}
