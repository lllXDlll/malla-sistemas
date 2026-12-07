// Caso de uso: importar el avance del invitado a la cuenta (HU20). Valida el cuerpo entero antes de
// escribir (400), se queda con la primera fila de cada código, pregunta al catálogo qué códigos existen
// (consulta 1) e inserta solo los cursos que la cuenta no tiene (consulta 2). No revisa prerrequisitos:
// el front envía filas coherentes (R14).
import { ErrorValidacion } from '../../../shared/errores-dominio.js';
import { validarEstado } from '../domain/estado.js';

export const MAXIMO_FILAS = 100;

function validarFilas(progreso) {
  if (!Array.isArray(progreso)) {
    throw new ErrorValidacion('El campo "progreso" debe ser una lista.');
  }
  if (progreso.length > MAXIMO_FILAS) {
    throw new ErrorValidacion(`El campo "progreso" admite como máximo ${MAXIMO_FILAS} filas.`);
  }
  for (const fila of progreso) {
    if (fila === null || typeof fila !== 'object' || typeof fila.codigo !== 'string') {
      throw new ErrorValidacion('Cada fila de "progreso" debe tener un "codigo" de texto.');
    }
    validarEstado(fila.estado);
  }
}

export function crearImportarProgreso({ repositorio, catalogo, reloj }) {
  return async function importarProgreso({ usuarioId, progreso }) {
    validarFilas(progreso);
    const primeras = new Map();
    for (const { codigo, estado } of progreso) {
      if (!primeras.has(codigo)) primeras.set(codigo, estado);
    }
    const existentes = new Set(await catalogo.existenCursos([...primeras.keys()]));
    const ignorados = [...primeras.keys()].filter((codigo) => !existentes.has(codigo)).sort();
    const filas = [...primeras].filter(([codigo]) => existentes.has(codigo)).map(([codigo, estado]) => ({ codigo, estado }));
    if (filas.length === 0) return { agregados: 0, ignorados };
    const actualizadoEn = reloj.ahora().toISOString();
    const agregados = await repositorio.insertarNuevos({ usuarioId, filas, actualizadoEn });
    return { agregados, ignorados };
  };
}
