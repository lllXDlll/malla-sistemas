// Caso de uso: requisitos de grado por categoría (HU13, HU07).

export function crearListarRequisitos({ repositorio }) {
  return async function listarRequisitos() {
    return { requisitos: await repositorio.listarRequisitos() };
  };
}
