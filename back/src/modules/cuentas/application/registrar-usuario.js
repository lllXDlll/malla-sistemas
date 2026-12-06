// Caso de uso: crear una cuenta (HU17). Valida, verifica Turnstile, guarda el hash y abre la sesión.
import { ErrorConflicto, ErrorValidacion } from '../../../shared/errores-dominio.js';
import { MENSAJE_CORREO_REPETIDO, MENSAJE_TURNSTILE, validarRegistro } from '../domain/politica.js';
import { abrirSesion } from './abrir-sesion.js';

export function crearRegistrarUsuario({ repositorio, hasher, verificadorTurnstile, tokens, reloj }) {
  return async function registrarUsuario(datos = {}, { ip } = {}) {
    const { nombre, email, password } = validarRegistro(datos);
    if (!(await verificadorTurnstile.verificar(datos.turnstileToken, ip))) {
      throw new ErrorValidacion(MENSAJE_TURNSTILE);
    }
    if (await repositorio.buscarPorEmail(email)) {
      throw new ErrorConflicto(MENSAJE_CORREO_REPETIDO);
    }
    const { hash, sal } = await hasher.derivar(password);
    const id = tokens.nuevoId();
    const creado = await repositorio.crearUsuario({ id, nombre, email, passwordHash: hash, passwordSalt: sal });
    if (!creado) throw new ErrorConflicto(MENSAJE_CORREO_REPETIDO);
    const token = await abrirSesion({ repositorio, tokens, reloj }, id);
    return { usuario: { nombre, email }, token };
  };
}
