// Caso de uso: cerrar sesión (HU18). Exige una sesión vigente y la borra de D1.

export function crearCerrarSesion({ repositorio, tokens, obtenerUsuarioDeSesion }) {
  return async function cerrarSesion(token) {
    await obtenerUsuarioDeSesion(token);
    await repositorio.borrarSesion(await tokens.huella(token));
  };
}
