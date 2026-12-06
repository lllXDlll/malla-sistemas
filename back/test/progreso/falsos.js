// Dobles en memoria para el módulo progreso.

export function crearRepositorioProgresoFalso() {
  const filas = new Map(); // `${usuarioId}|${codigo}` -> { codigo, estado, actualizadoEn }
  return {
    filas,
    async listar(usuarioId) {
      return [...filas.entries()]
        .filter(([clave]) => clave.startsWith(`${usuarioId}|`))
        .map(([, fila]) => ({ ...fila }))
        .sort((a, b) => a.codigo.localeCompare(b.codigo));
    },
    async guardar({ usuarioId, codigo, estado, actualizadoEn }) {
      filas.set(`${usuarioId}|${codigo}`, { codigo, estado, actualizadoEn });
    },
    async quitar({ usuarioId, codigo }) {
      filas.delete(`${usuarioId}|${codigo}`);
    },
  };
}

export function crearCatalogoFalso(codigos = ['IS-181', 'IS-182', 'IS-281']) {
  return { async existeCurso(codigo) { return codigos.includes(codigo); } };
}
