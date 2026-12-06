// Caso de uso para otros módulos: cuáles de una lista de códigos existen, en una sola consulta.

export function crearExistenCursos({ repositorio }) {
  return async function existenCursos(codigos) {
    const unicos = [...new Set(codigos)];
    if (unicos.length === 0) return [];
    return repositorio.existenCursos(unicos);
  };
}
