// Reglas del catálogo: formato del código y orden de las listas de cursos (docs/02-DOMINIO-MALLA.md sección 1).

const FORMATO_CODIGO = /^[A-Z]{2}-\d{3}$/;

export function esCodigoValido(codigo) {
  return typeof codigo === 'string' && FORMATO_CODIGO.test(codigo);
}

export function compararCursos(a, b) {
  return a.semestre - b.semestre || (a.codigo < b.codigo ? -1 : a.codigo > b.codigo ? 1 : 0);
}

export function ordenarCursos(cursos) {
  return [...cursos].sort(compararCursos);
}
