// Caso de uso: un curso con los códigos que lo tienen como prerrequisito directo (HU13, HU02).
import { esCodigoValido } from '../domain/curso.js';
import { ErrorNoEncontrado } from '../../../shared/errores-dominio.js';

export function crearObtenerCurso({ repositorio }) {
  return async function obtenerCurso(codigo) {
    if (!esCodigoValido(codigo)) {
      throw new ErrorNoEncontrado(`El curso ${codigo} no existe.`);
    }
    const curso = await repositorio.obtenerCurso(codigo);
    if (!curso) {
      throw new ErrorNoEncontrado(`El curso ${codigo} no existe.`);
    }
    const desbloquea = await repositorio.listarDesbloquea(codigo);
    return { curso, desbloquea: [...desbloquea].sort() };
  };
}
