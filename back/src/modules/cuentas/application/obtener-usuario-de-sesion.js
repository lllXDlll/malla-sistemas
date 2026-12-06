// Caso de uso: identificar al usuario a partir del token de la cookie. Sin token, token desconocido
// o sesión vencida: ErrorNoAutenticado (401).
import { ErrorNoAutenticado } from '../../../shared/errores-dominio.js';

export function crearObtenerUsuarioDeSesion({ repositorio, tokens, reloj }) {
  return async function obtenerUsuarioDeSesion(token) {
    if (!token) throw new ErrorNoAutenticado();
    const huella = await tokens.huella(token);
    const usuario = await repositorio.buscarUsuarioDeSesion(huella, reloj.ahora().toISOString());
    if (!usuario) throw new ErrorNoAutenticado();
    return usuario;
  };
}
