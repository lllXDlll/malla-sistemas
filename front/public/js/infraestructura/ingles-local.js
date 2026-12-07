// Casilla "Idioma inglés acreditado" (HU07, P09) en localStorage. Una sola clave por navegador,
// haya o no sesión (defecto de P09). Si el almacén no está disponible o falla, la casilla sigue
// en memoria hasta cerrar la página, igual que progreso-local.

export const CLAVE_INGLES = 'malla-sistemas:ingles-acreditado';

function localStorageDelNavegador() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function crearInglesLocal(opciones = {}) {
  const almacen = 'almacen' in opciones ? opciones.almacen : localStorageDelNavegador();
  let memoria = null;

  return {
    leer() {
      if (memoria === null) {
        try {
          memoria = almacen?.getItem(CLAVE_INGLES) === 'true';
        } catch {
          memoria = false;
        }
      }
      return memoria;
    },
    guardar(valor) {
      memoria = Boolean(valor);
      try {
        almacen?.setItem(CLAVE_INGLES, String(memoria));
      } catch {
        // Sin almacén: la casilla vive solo en memoria.
      }
    },
  };
}
