// Avance de la cuenta en D1 (HU19). Misma interfaz que progreso-local:
// listar() -> { codigo: estado }, guardar(codigo, estado), quitar(codigo).
// importar(filas) agrega a la cuenta solo los cursos que no tiene (HU20).
// Los errores se propagan (ErrorApi) para que la aplicación revierta el cambio.

export function crearProgresoRemoto(cliente) {
  const ruta = (codigo) => `/api/progreso/${encodeURIComponent(codigo)}`;
  return {
    async listar() {
      const { progreso } = await cliente.obtenerJson('/api/progreso');
      return Object.fromEntries(progreso.map(({ codigo, estado }) => [codigo, estado]));
    },
    async guardar(codigo, estado) {
      await cliente.enviarJson('PUT', ruta(codigo), { estado });
    },
    async quitar(codigo) {
      await cliente.enviarJson('DELETE', ruta(codigo));
    },
    importar(filas) {
      return cliente.enviarJson('POST', '/api/progreso/importar', { progreso: filas });
    },
  };
}
