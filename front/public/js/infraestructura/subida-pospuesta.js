// Marca "Ahora no" de la subida del avance del invitado (HU20) en sessionStorage: la pregunta no
// vuelve en esa pestaña hasta cerrarla. Si el almacén no está disponible o falla, la marca vive en
// memoria hasta recargar.

export const CLAVE_SUBIDA_POSPUESTA = 'malla-sistemas:subida-pospuesta';

function sessionStorageDelNavegador() {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
}

export function crearSubidaPospuesta(opciones = {}) {
  const almacen = 'almacen' in opciones ? opciones.almacen : sessionStorageDelNavegador();
  let enMemoria = false;

  return {
    estaPospuesta() {
      if (enMemoria) return true;
      try {
        return almacen?.getItem(CLAVE_SUBIDA_POSPUESTA) === 'true';
      } catch {
        return false;
      }
    },
    posponer() {
      enMemoria = true;
      try {
        almacen?.setItem(CLAVE_SUBIDA_POSPUESTA, 'true');
      } catch {
        // Sin almacén: la marca vive en memoria.
      }
    },
  };
}
