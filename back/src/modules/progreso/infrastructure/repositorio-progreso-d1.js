// Repositorio D1 del módulo progreso. Toda consulta filtra por usuario_id y usa parámetros enlazados.

const SQL_LISTAR = `
SELECT curso_codigo, estado, actualizado_en
FROM progreso WHERE usuario_id = ?
ORDER BY curso_codigo`;

const SQL_GUARDAR = `
INSERT INTO progreso (usuario_id, curso_codigo, estado, actualizado_en) VALUES (?, ?, ?, ?)
ON CONFLICT (usuario_id, curso_codigo) DO UPDATE SET estado = excluded.estado, actualizado_en = excluded.actualizado_en`;

const SQL_QUITAR = 'DELETE FROM progreso WHERE usuario_id = ? AND curso_codigo = ?';

// Una sola sentencia para toda la importación: 3 parámetros sin importar cuántas filas lleguen.
// WHERE true evita la ambigüedad de SQLite entre SELECT y ON CONFLICT.
const SQL_INSERTAR_NUEVOS = `
INSERT INTO progreso (usuario_id, curso_codigo, estado, actualizado_en)
SELECT ?, json_extract(value, '$.codigo'), json_extract(value, '$.estado'), ?
FROM json_each(?) WHERE true
ON CONFLICT (usuario_id, curso_codigo) DO NOTHING`;

export function crearRepositorioProgresoD1(db) {
  return {
    async listar(usuarioId) {
      const { results } = await db.prepare(SQL_LISTAR).bind(usuarioId).all();
      return results.map((fila) => ({ codigo: fila.curso_codigo, estado: fila.estado, actualizadoEn: fila.actualizado_en }));
    },
    async guardar({ usuarioId, codigo, estado, actualizadoEn }) {
      await db.prepare(SQL_GUARDAR).bind(usuarioId, codigo, estado, actualizadoEn).run();
    },
    async quitar({ usuarioId, codigo }) {
      await db.prepare(SQL_QUITAR).bind(usuarioId, codigo).run();
    },
    // Devuelve cuántas filas se agregaron; las que la cuenta ya tenía no cambian.
    async insertarNuevos({ usuarioId, filas, actualizadoEn }) {
      const { meta } = await db.prepare(SQL_INSERTAR_NUEVOS).bind(usuarioId, actualizadoEn, JSON.stringify(filas)).run();
      return meta.changes;
    },
  };
}

// Punto de entrada desde la raíz de composición: el binding DB solo se lee aquí.
export function crearRepositorioDesdeEntorno(env) {
  return crearRepositorioProgresoD1(env.DB);
}
