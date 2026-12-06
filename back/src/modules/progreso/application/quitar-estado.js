// Caso de uso: volver un curso a pendiente (HU19). No falla si la fila no existía.

export function crearQuitarEstado({ repositorio }) {
  return async function quitarEstado({ usuarioId, codigo }) {
    await repositorio.quitar({ usuarioId, codigo });
  };
}
