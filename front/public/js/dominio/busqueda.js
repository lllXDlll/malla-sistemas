// Búsqueda y filtros de la malla (HU04). Funciones puras.

export const FILTROS = Object.freeze(['todos', 'electivo', 'general', 'especifico', 'especialidad']);

// Minúsculas, sin tildes y sin espacios a los lados: "  Métodos " -> "metodos".
export function normalizarTexto(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

// texto: se busca en el código y en el nombre. filtro: 'todos', 'electivo' o un tipo de curso.
export function coincideCurso(curso, { texto = '', filtro = 'todos' } = {}) {
  if (filtro === 'electivo' && !curso.electivo) return false;
  if (filtro !== 'todos' && filtro !== 'electivo' && curso.tipo !== filtro) return false;
  const buscado = normalizarTexto(texto);
  if (!buscado) return true;
  return normalizarTexto(curso.codigo).includes(buscado) || normalizarTexto(curso.nombre).includes(buscado);
}
