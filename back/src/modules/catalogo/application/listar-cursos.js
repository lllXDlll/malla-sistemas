// Caso de uso: todo el plan en una llamada (HU13). Una sola consulta al repositorio.
import { ordenarCursos } from '../domain/curso.js';

export function crearListarCursos({ repositorio }) {
  return async function listarCursos() {
    const cursos = await repositorio.listarCursos();
    return { cursos: ordenarCursos(cursos) };
  };
}
