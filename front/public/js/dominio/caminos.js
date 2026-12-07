// Cadenas de prerrequisitos y consecuencias de un cambio (docs/02-DOMINIO-MALLA.md, reglas R8, R9, R10 y R16). Funciones puras.
import { evaluarMalla } from './elegibilidad.js';

// Orden de toda lista de cursos del dominio: semestre ascendente y luego código.
export function ordenarCodigos(cursos, codigos) {
  const semestre = new Map(cursos.map((curso) => [curso.codigo, curso.semestre]));
  return [...codigos].sort((a, b) => (semestre.get(a) - semestre.get(b)) || (a < b ? -1 : a > b ? 1 : 0));
}

function recorrer(codigo, vecinos) {
  const vistos = new Set();
  const pendientes = [...(vecinos.get(codigo) ?? [])];
  while (pendientes.length > 0) {
    const actual = pendientes.pop();
    if (vistos.has(actual) || actual === codigo) continue;
    vistos.add(actual);
    pendientes.push(...(vecinos.get(actual) ?? []));
  }
  return vistos;
}

// R8: cursos que tienen a `codigo` como prerrequisito, directa o indirectamente.
export function dependientes(cursos, codigo) {
  const hijos = new Map();
  for (const curso of cursos) {
    for (const requisito of curso.prerrequisitos) {
      if (!hijos.has(requisito)) hijos.set(requisito, []);
      hijos.get(requisito).push(curso.codigo);
    }
  }
  return ordenarCodigos(cursos, recorrer(codigo, hijos));
}

// R16: prerrequisitos de `codigo`, directos o indirectos.
export function antecesores(cursos, codigo) {
  const padres = new Map(cursos.map((curso) => [curso.codigo, curso.prerrequisitos]));
  return ordenarCodigos(cursos, recorrer(codigo, padres));
}

// Aristas (prerrequisito → curso) con los dos extremos en `conjunto`, ordenadas por el curso de
// llegada (semestre y código) y luego por el de salida.
function aristasEntre(cursos, conjunto) {
  const orden = new Map(ordenarCodigos(cursos, cursos.map((curso) => curso.codigo)).map((codigo, i) => [codigo, i]));
  return cursos
    .filter((curso) => conjunto.has(curso.codigo))
    .flatMap((curso) => curso.prerrequisitos.filter((requisito) => conjunto.has(requisito)).map((requisito) => ({ desde: requisito, hacia: curso.codigo })))
    .sort((a, b) => (orden.get(a.hacia) - orden.get(b.hacia)) || (orden.get(a.desde) - orden.get(b.desde)));
}

// R9: qué se abre al aprobar `codigo`, partiendo de `estados` (no los modifica).
export function caminosAlAprobar(cursos, estados, codigo) {
  const antes = evaluarMalla(cursos, estados);
  const despues = evaluarMalla(cursos, { ...estados, [codigo]: 'aprobado' });
  const seHabilitan = ordenarCodigos(cursos, cursos
    .map((curso) => curso.codigo)
    .filter((c) => c !== codigo && antes[c]?.situacion === 'bloqueado' && despues[c]?.situacion === 'habilitado'));
  const suyos = dependientes(cursos, codigo);
  const enSeHabilitan = new Set(seHabilitan);
  const caminoAbierto = suyos.filter((c) => estados[c] !== 'aprobado' && !enSeHabilitan.has(c));
  const esDependiente = new Set(suyos);
  const porCreditos = seHabilitan.filter((c) => !esDependiente.has(c));
  const aristas = aristasEntre(cursos, new Set([codigo, ...seHabilitan, ...caminoAbierto]));
  return { seHabilitan, caminoAbierto, porCreditos, aristas };
}

// R10: qué se bloquea al desaprobar `codigo`. Igual en simulación y en un cambio real.
export function consecuenciasAlDesaprobar(cursos, codigo) {
  const bloqueados = dependientes(cursos, codigo);
  const enBloqueo = new Set(bloqueados);
  const creditos = cursos.filter((curso) => enBloqueo.has(curso.codigo)).reduce((suma, curso) => suma + curso.creditos, 0);
  return { bloqueados, creditos, aristas: aristasEntre(cursos, new Set([codigo, ...bloqueados])) };
}
