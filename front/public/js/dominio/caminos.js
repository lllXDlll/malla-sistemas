// Cadenas de prerrequisitos (docs/02-DOMINIO-MALLA.md, reglas R8 y R16). Funciones puras.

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
