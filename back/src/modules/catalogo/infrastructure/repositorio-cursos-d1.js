// Repositorio D1 del catálogo. Convierte columnas SQL al formato JSON de docs/03-DATOS.md sección 3.
// Toda consulta usa parámetros enlazados.

const COLUMNAS_CURSO = `
  c.codigo, c.nombre, c.creditos, c.ht, c.hp, c.hl, c.serie, c.semestre, c.tipo,
  c.electivo, c.no_exonerable, c.creditos_minimos,
  json_group_array(p.requiere) FILTER (WHERE p.requiere IS NOT NULL) AS prerrequisitos`;

const SQL_LISTAR_CURSOS = `
SELECT ${COLUMNAS_CURSO}
FROM cursos c
LEFT JOIN prerrequisitos p ON p.curso = c.codigo
GROUP BY c.codigo
ORDER BY c.semestre, c.codigo`;

const SQL_OBTENER_CURSO = `
SELECT ${COLUMNAS_CURSO}
FROM cursos c
LEFT JOIN prerrequisitos p ON p.curso = c.codigo
WHERE c.codigo = ?
GROUP BY c.codigo`;

const SQL_DESBLOQUEA = 'SELECT curso FROM prerrequisitos WHERE requiere = ? ORDER BY curso';

const SQL_REQUISITOS = `
SELECT categoria, cantidad, creditos
FROM requisitos_grado
ORDER BY CASE categoria WHEN 'obligatorias' THEN 1 WHEN 'electivas' THEN 2 WHEN 'idioma' THEN 3 ELSE 4 END`;

const SQL_EXISTEN = 'SELECT codigo FROM cursos WHERE codigo IN (SELECT value FROM json_each(?))';

function leerPrerrequisitos(valor) {
  const lista = typeof valor === 'string' ? JSON.parse(valor) : (valor ?? []);
  return lista.filter((codigo) => typeof codigo === 'string').sort();
}

export function filaACurso(fila) {
  return {
    codigo: fila.codigo,
    nombre: fila.nombre,
    creditos: fila.creditos,
    ht: fila.ht,
    hp: fila.hp,
    hl: fila.hl,
    serie: fila.serie,
    semestre: fila.semestre,
    tipo: fila.tipo,
    electivo: fila.electivo === 1,
    noExonerable: fila.no_exonerable === 1,
    creditosMinimos: fila.creditos_minimos,
    prerrequisitos: leerPrerrequisitos(fila.prerrequisitos),
  };
}

export function crearRepositorioCursosD1(db) {
  return {
    async listarCursos() {
      const { results } = await db.prepare(SQL_LISTAR_CURSOS).all();
      return results.map(filaACurso);
    },
    async obtenerCurso(codigo) {
      const fila = await db.prepare(SQL_OBTENER_CURSO).bind(codigo).first();
      return fila ? filaACurso(fila) : null;
    },
    async listarDesbloquea(codigo) {
      const { results } = await db.prepare(SQL_DESBLOQUEA).bind(codigo).all();
      return results.map((fila) => fila.curso);
    },
    async listarRequisitos() {
      const { results } = await db.prepare(SQL_REQUISITOS).all();
      return results.map(({ categoria, cantidad, creditos }) => ({ categoria, cantidad, creditos }));
    },
    async existenCursos(codigos) {
      const { results } = await db.prepare(SQL_EXISTEN).bind(JSON.stringify(codigos)).all();
      return results.map((fila) => fila.codigo);
    },
  };
}

// Punto de entrada desde la raíz de composición: el binding DB solo se lee aquí.
export function crearRepositorioDesdeEntorno(env) {
  return crearRepositorioCursosD1(env.DB);
}
