// Progreso del invitado en localStorage (HU05, P14). Misma interfaz que progreso-remoto:
// listar(), guardar(codigo, estado), quitar(codigo). Además vaciar(), tras subir el avance a la cuenta (HU20). Si el almacén no está disponible o falla
// (modo privado, cuota llena), sigue funcionando en memoria y no muestra error.

export const CLAVE_PROGRESO_INVITADO = 'malla-sistemas:progreso-invitado';

function localStorageDelNavegador() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

function esDiccionario(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

export function crearProgresoLocal(opciones = {}) {
  const almacen = 'almacen' in opciones ? opciones.almacen : localStorageDelNavegador();
  let memoria = null;

  function leer() {
    if (memoria) return memoria;
    let guardado = null;
    try {
      guardado = almacen ? JSON.parse(almacen.getItem(CLAVE_PROGRESO_INVITADO) ?? 'null') : null;
    } catch {
      guardado = null;
    }
    memoria = esDiccionario(guardado) ? { ...guardado } : {};
    return memoria;
  }

  function escribir() {
    try {
      almacen?.setItem(CLAVE_PROGRESO_INVITADO, JSON.stringify(memoria));
    } catch {
      // Sin almacén: el avance vive solo en memoria hasta cerrar la página.
    }
  }

  return {
    async listar() {
      return { ...leer() };
    },
    async guardar(codigo, estado) {
      leer()[codigo] = estado;
      escribir();
    },
    async quitar(codigo) {
      delete leer()[codigo];
      escribir();
    },
    async vaciar() {
      memoria = {};
      try {
        almacen?.removeItem(CLAVE_PROGRESO_INVITADO);
      } catch {
        // Sin almacén: basta con vaciar la memoria.
      }
    },
  };
}
