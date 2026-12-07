// Preferencia de tema (modo oscuro) en localStorage: 'claro', 'oscuro' o 'sistema' (por defecto).
// Es una preferencia de la interfaz, no avance: no va al back ni depende de la sesión.
// Si el almacén no está disponible o falla, la preferencia vive en memoria hasta recargar.
// js/infraestructura/pintado-inicial.js lee la misma clave antes del primer pintado.

export const CLAVE_TEMA = 'malla-sistemas:tema';
export const PREFERENCIAS_TEMA = ['claro', 'oscuro', 'sistema'];

const valida = (valor) => (PREFERENCIAS_TEMA.includes(valor) ? valor : 'sistema');

function localStorageDelNavegador() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function crearTemaLocal(opciones = {}) {
  const almacen = 'almacen' in opciones ? opciones.almacen : localStorageDelNavegador();
  let enMemoria = null;

  return {
    leer() {
      if (enMemoria) return enMemoria;
      try {
        return valida(almacen?.getItem(CLAVE_TEMA));
      } catch {
        return 'sistema';
      }
    },
    guardar(preferencia) {
      enMemoria = valida(preferencia);
      try {
        almacen?.setItem(CLAVE_TEMA, enMemoria);
      } catch {
        // Sin almacén: la preferencia vive en memoria.
      }
    },
  };
}
