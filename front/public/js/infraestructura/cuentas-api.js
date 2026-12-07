// Cuentas por la API (docs/04-API.md, sección Cuentas). La sesión vive en una cookie HttpOnly:
// el navegador la envía y la guarda solo; este archivo nunca la lee.

export function crearCuentasApi(cliente) {
  return {
    // Usuario de la sesión ({ nombre, email }) o null si no hay sesión (401).
    async usuarioActual() {
      try {
        const { usuario } = await cliente.obtenerJson('/api/me');
        return usuario;
      } catch (error) {
        if (error.status === 401) return null;
        throw error;
      }
    },
    async registrar({ nombre, email, password, turnstileToken }) {
      const { usuario } = await cliente.enviarJson('POST', '/api/registro', { nombre, email, password, turnstileToken });
      return usuario;
    },
    async iniciarSesion({ email, password }) {
      const { usuario } = await cliente.enviarJson('POST', '/api/login', { email, password });
      return usuario;
    },
    async cerrarSesion() {
      await cliente.enviarJson('POST', '/api/logout');
    },
  };
}
