// API pública del módulo cuentas: rutas y usuarioDeSesion(request).
// Recibe el entorno del Worker (producción) o sus dependencias ya creadas (pruebas).
import { crearRegistrarUsuario } from './application/registrar-usuario.js';
import { crearIniciarSesion } from './application/iniciar-sesion.js';
import { crearCerrarSesion } from './application/cerrar-sesion.js';
import { crearObtenerUsuarioDeSesion } from './application/obtener-usuario-de-sesion.js';
import { crearRepositorioUsuariosD1 } from './infrastructure/repositorio-usuarios-d1.js';
import { crearHasherPbkdf2 } from './infrastructure/hasher-pbkdf2.js';
import { crearVerificadorTurnstile } from './infrastructure/verificador-turnstile.js';
import { crearTokens } from './infrastructure/tokens.js';
import { crearRutas } from './http/rutas.js';
import { leerCookie, NOMBRE_COOKIE_SESION } from '../../shared/http/cookies.js';

const relojDelSistema = { ahora: () => new Date() };

export function crearModuloCuentas({
  env,
  repositorio = crearRepositorioUsuariosD1(env.DB),
  hasher = crearHasherPbkdf2(),
  verificadorTurnstile = crearVerificadorTurnstile({ secreto: env.TURNSTILE_SECRET }),
  tokens = crearTokens(),
  reloj = relojDelSistema,
}) {
  const deps = { repositorio, hasher, verificadorTurnstile, tokens, reloj };
  const obtenerUsuarioDeSesion = crearObtenerUsuarioDeSesion(deps);
  return {
    rutas: crearRutas({
      registrarUsuario: crearRegistrarUsuario(deps),
      iniciarSesion: crearIniciarSesion(deps),
      cerrarSesion: crearCerrarSesion({ ...deps, obtenerUsuarioDeSesion }),
      obtenerUsuarioDeSesion,
    }),
    // Usuario de la petición ({ id, nombre, email }) o ErrorNoAutenticado. Solo desde la cookie.
    usuarioDeSesion(request) {
      return obtenerUsuarioDeSesion(leerCookie(request, NOMBRE_COOKIE_SESION));
    },
  };
}
