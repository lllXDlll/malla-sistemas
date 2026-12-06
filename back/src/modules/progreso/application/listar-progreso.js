// Caso de uso: leer el avance de la cuenta de la sesión (HU19).

export function crearListarProgreso({ repositorio }) {
  return async function listarProgreso(usuarioId) {
    return { progreso: await repositorio.listar(usuarioId) };
  };
}
