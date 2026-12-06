// Crea una sesión para el usuario: token aleatorio para la cookie y solo su huella en D1.
// Lo usan registrar-usuario e iniciar-sesion.
import { vencimientoSesion } from '../domain/politica.js';

export async function abrirSesion({ repositorio, tokens, reloj }, usuarioId) {
  const token = tokens.generar();
  await repositorio.crearSesion({
    tokenHash: await tokens.huella(token),
    usuarioId,
    expiraEn: vencimientoSesion(reloj.ahora()),
  });
  return token;
}
