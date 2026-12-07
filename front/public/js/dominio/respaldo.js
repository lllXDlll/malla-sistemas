// Respaldo del avance en un archivo JSON (HU08): { "progreso": [{ "codigo", "estado" }] }. Funciones puras.
// El JSON se parsea fuera (en la UI); aquí llega el objeto ya leído, así que nada lanza errores.
import { APROBADO, DESAPROBADO } from './elegibilidad.js';

const ESTADOS_GUARDABLES = [APROBADO, DESAPROBADO];

// estados: { codigo: estado }. Solo aprobados y desaprobados, ordenados por código.
export function crearRespaldo(estados) {
  const progreso = Object.keys(estados)
    .filter((codigo) => ESTADOS_GUARDABLES.includes(estados[codigo]))
    .sort()
    .map((codigo) => ({ codigo, estado: estados[codigo] }));
  return { progreso };
}

// Devuelve { valido, estados, ignorados }. valido es false si datos no es un objeto con la lista progreso.
// Una fila con un código inexistente o un estado no válido va a ignorados (sin repetir, en el orden del archivo).
// Si un código se repite, cuenta su primera fila. Las filas sin código de texto se descartan.
export function leerRespaldo(cursos, datos) {
  const esObjeto = datos !== null && typeof datos === 'object' && !Array.isArray(datos);
  if (!esObjeto || !Array.isArray(datos.progreso)) return { valido: false, estados: {}, ignorados: [] };

  const existentes = new Set(cursos.map((curso) => curso.codigo));
  const estados = {};
  const vistos = new Set();
  const ignorados = [];
  for (const fila of datos.progreso) {
    const codigo = fila?.codigo;
    if (typeof codigo !== 'string' || vistos.has(codigo)) continue;
    vistos.add(codigo);
    if (existentes.has(codigo) && ESTADOS_GUARDABLES.includes(fila.estado)) estados[codigo] = fila.estado;
    else ignorados.push(codigo);
  }
  return { valido: true, estados, ignorados };
}
