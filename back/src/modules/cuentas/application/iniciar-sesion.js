// Caso de uso: iniciar sesión (HU18). Mismo mensaje para correo inexistente y contraseña incorrecta;
// bloqueo de 15 minutos al quinto fallo; durante el bloqueo no se revisa la contraseña.
import { ErrorBloqueado, ErrorNoAutenticado } from '../../../shared/errores-dominio.js';
import {
  MENSAJE_BLOQUEO, MENSAJE_CREDENCIALES, estaBloqueado, registrarFallo, validarCredenciales,
} from '../domain/politica.js';
import { abrirSesion } from './abrir-sesion.js';

export function crearIniciarSesion({ repositorio, hasher, tokens, reloj }) {
  return async function iniciarSesion(datos = {}) {
    const { email, password } = validarCredenciales(datos);
    const usuario = await repositorio.buscarPorEmail(email);
    if (!usuario) {
      await hasher.simular(password); // Mismo costo que una cuenta real: no revela qué correos existen.
      throw new ErrorNoAutenticado(MENSAJE_CREDENCIALES);
    }
    const ahora = reloj.ahora();
    if (estaBloqueado(usuario.bloqueadoHasta, ahora)) {
      throw new ErrorBloqueado(MENSAJE_BLOQUEO);
    }
    if (!(await hasher.verificar(password, usuario.passwordSalt, usuario.passwordHash))) {
      await repositorio.actualizarIntentos(usuario.id, registrarFallo(usuario.intentosFallidos, ahora));
      throw new ErrorNoAutenticado(MENSAJE_CREDENCIALES);
    }
    if (usuario.intentosFallidos !== 0 || usuario.bloqueadoHasta) {
      await repositorio.actualizarIntentos(usuario.id, { intentosFallidos: 0, bloqueadoHasta: null });
    }
    const token = await abrirSesion({ repositorio, tokens, reloj }, usuario.id);
    return { usuario: { nombre: usuario.nombre, email: usuario.email }, token };
  };
}
