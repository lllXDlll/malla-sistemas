// Situación de cada curso según los estados del estudiante (docs/02-DOMINIO-MALLA.md, reglas R1 a R7).
// Funciones puras: no tocan el DOM, la red ni el almacenamiento.

export const APROBADO = 'aprobado';
export const DESAPROBADO = 'desaprobado';
export const PENDIENTE = 'pendiente';
export const ELECTIVOS_REQUERIDOS = 3;

export function indexarCursos(cursos) {
  return Object.fromEntries(cursos.map((curso) => [curso.codigo, curso]));
}

// R1: solo suman los aprobados.
export function creditosAprobados(cursos, estados) {
  let total = 0;
  for (const curso of cursos) {
    if (estados[curso.codigo] === APROBADO) total += curso.creditos;
  }
  return total;
}

function contarElectivosAprobados(cursos, estados) {
  return cursos.filter((curso) => curso.electivo && estados[curso.codigo] === APROBADO).length;
}

// R2 a R6 (y R7 si se pasa la cantidad de electivos aprobados).
export function evaluarCurso(curso, indice, estados, creditos, electivosAprobados = 0) {
  const estado = estados[curso.codigo];
  if (estado === APROBADO) {
    return { codigo: curso.codigo, situacion: APROBADO, desaprobado: false, opcional: false, motivos: [] };
  }
  const motivos = [];
  for (const requisito of curso.prerrequisitos) {
    if (estados[requisito] !== APROBADO) motivos.push({ tipo: 'prerrequisito', curso: requisito });
  }
  if (curso.creditosMinimos > creditos) {
    motivos.push({ tipo: 'creditos', minimo: curso.creditosMinimos, faltan: curso.creditosMinimos - creditos });
  }
  return {
    codigo: curso.codigo,
    situacion: motivos.length === 0 ? 'habilitado' : 'bloqueado',
    desaprobado: estado === DESAPROBADO,
    opcional: Boolean(curso.electivo) && electivosAprobados >= ELECTIVOS_REQUERIDOS,
    motivos,
  };
}

export function evaluarMalla(cursos, estados) {
  const indice = indexarCursos(cursos);
  const creditos = creditosAprobados(cursos, estados);
  const electivos = contarElectivosAprobados(cursos, estados);
  const resultado = {};
  for (const curso of cursos) {
    resultado[curso.codigo] = evaluarCurso(curso, indice, estados, creditos, electivos);
  }
  return resultado;
}
