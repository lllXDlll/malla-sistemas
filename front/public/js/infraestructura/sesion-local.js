// Estado de sesión recordado en localStorage, para pintar la barra superior en su forma final desde el
// primer cuadro (js/infraestructura/pintado-inicial.js lee la misma clave). Con sesión guarda solo el
// nombre visible: nunca el correo ni el token. Sin sesión borra la clave. GET /api/me confirma o corrige.
// Si el almacén no está disponible o falla, no se recuerda nada y la barra se comporta como invitado.

export const CLAVE_SESION = 'malla-sistemas:sesion';

function localStorageDelNavegador() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function crearSesionLocal(opciones = {}) {
  const almacen = 'almacen' in opciones ? opciones.almacen : localStorageDelNavegador();

  return {
    // { nombre } con sesión recordada; null si es invitado o no hay nada válido.
    leer() {
      try {
        const valor = JSON.parse(almacen?.getItem(CLAVE_SESION) ?? 'null');
        return typeof valor?.nombre === 'string' && valor.nombre ? { nombre: valor.nombre } : null;
      } catch {
        return null;
      }
    },
    guardar(usuario) {
      try {
        if (usuario?.nombre) almacen?.setItem(CLAVE_SESION, JSON.stringify({ nombre: usuario.nombre }));
        else almacen?.removeItem(CLAVE_SESION);
      } catch {
        // Sin almacén: no se recuerda la sesión.
      }
    },
  };
}
