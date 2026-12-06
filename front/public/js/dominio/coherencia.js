// Coherencia del avance (docs/02-DOMINIO-MALLA.md, reglas R13 a R15). Funciones puras:
// nunca modifican el diccionario recibido, devuelven uno nuevo.
import { APROBADO, DESAPROBADO, PENDIENTE, creditosAprobados, evaluarCurso, evaluarMalla, indexarCursos } from './elegibilidad.js';
import { ordenarCodigos } from './caminos.js';

function cumpleRequisitos(curso, conjunto, creditos) {
  return curso.prerrequisitos.every((requisito) => conjunto.has(requisito)) && curso.creditosMinimos <= creditos;
}

// R14: cierre desde un conjunto vacío. Entra cada aprobado cuyos prerrequisitos ya estén en el
// conjunto y cuyo mínimo cubran los créditos del conjunto; se repite hasta que no entre ninguno.
// Un desaprobado se conserva si cumple sus requisitos con ese conjunto. Lo demás pasa a pendiente.
function aplicarCoherencia(cursos, estados) {
  const aprobados = cursos.filter((curso) => estados[curso.codigo] === APROBADO);
  const conjunto = new Set();
  let creditos = 0;
  let entro = true;
  while (entro) {
    entro = false;
    for (const curso of aprobados) {
      if (conjunto.has(curso.codigo) || !cumpleRequisitos(curso, conjunto, creditos)) continue;
      conjunto.add(curso.codigo);
      creditos += curso.creditos;
      entro = true;
    }
  }
  const resultado = {};
  const desmarcados = [];
  for (const curso of cursos) {
    const estado = estados[curso.codigo];
    if (estado === APROBADO && conjunto.has(curso.codigo)) resultado[curso.codigo] = APROBADO;
    else if (estado === DESAPROBADO && cumpleRequisitos(curso, conjunto, creditos)) resultado[curso.codigo] = DESAPROBADO;
    else if (estado === APROBADO || estado === DESAPROBADO) desmarcados.push(curso.codigo);
  }
  return { estados: resultado, desmarcados: ordenarCodigos(cursos, desmarcados) };
}

// Copia con solo los códigos del catálogo y los valores válidos.
function depurar(cursos, estados) {
  const limpio = {};
  for (const curso of cursos) {
    const estado = estados[curso.codigo];
    if (estado === APROBADO || estado === DESAPROBADO) limpio[curso.codigo] = estado;
  }
  return limpio;
}

// R13 y R14.
export function aplicarCambio(cursos, estados, codigo, nuevoEstado) {
  const actuales = depurar(cursos, estados);
  const curso = indexarCursos(cursos)[codigo];
  if (curso && nuevoEstado !== PENDIENTE) {
    // Se evalúa como si estuviera pendiente: un curso no cuenta para su propio mínimo.
    const sinCurso = { ...actuales };
    delete sinCurso[codigo];
    const evaluacion = evaluarCurso(curso, null, sinCurso, creditosAprobados(cursos, sinCurso));
    if (evaluacion.situacion === 'bloqueado') {
      return { permitido: false, motivos: evaluacion.motivos, estados: { ...estados }, desmarcados: [] };
    }
  }
  const cambiados = { ...actuales };
  if (nuevoEstado === APROBADO || nuevoEstado === DESAPROBADO) cambiados[codigo] = nuevoEstado;
  else delete cambiados[codigo];
  const { estados: coherentes, desmarcados } = aplicarCoherencia(cursos, cambiados);
  return { permitido: true, motivos: [], estados: coherentes, desmarcados: desmarcados.filter((c) => c !== codigo) };
}

// R15.
export function semestreAprobable(cursos, estados, semestre) {
  const malla = evaluarMalla(cursos, estados);
  const sinAprobar = cursos.filter((curso) => curso.semestre === semestre && malla[curso.codigo].situacion !== APROBADO);
  return sinAprobar.length > 0 && sinAprobar.every((curso) => malla[curso.codigo].situacion === 'habilitado');
}

// R14 sobre un avance guardado: descarta códigos desconocidos y valores no válidos sin listarlos,
// y desmarca los cursos válidos que no cumplen sus requisitos.
export function normalizarEstados(cursos, estados) {
  return aplicarCoherencia(cursos, depurar(cursos, estados ?? {}));
}
