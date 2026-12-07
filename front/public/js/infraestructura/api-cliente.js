// Cliente HTTP de la API. Siempre rutas relativas (/api/...): el Worker del front las reenvía al back.

export class ErrorApi extends Error {
  constructor(status, codigo, mensaje) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
    this.codigo = codigo;
  }
}

async function leerError(respuesta) {
  try {
    const cuerpo = await respuesta.json();
    if (cuerpo?.error?.codigo) {
      return new ErrorApi(respuesta.status, cuerpo.error.codigo, cuerpo.error.mensaje);
    }
  } catch {
    // El cuerpo no era JSON: se usa el mensaje genérico.
  }
  return new ErrorApi(respuesta.status, 'error_interno', 'Ocurrió un error. Intenta de nuevo.');
}

export function crearApiCliente({ fetch: fetchImpl = (...args) => globalThis.fetch(...args) } = {}) {
  async function pedir(ruta, opciones) {
    let respuesta;
    try {
      respuesta = await fetchImpl(ruta, opciones);
    } catch {
      throw new ErrorApi(0, 'red', 'No se pudo conectar con el servidor.');
    }
    if (!respuesta.ok) {
      throw await leerError(respuesta);
    }
    return respuesta.status === 204 ? null : respuesta.json();
  }

  return {
    obtenerJson(ruta) {
      return pedir(ruta, { headers: { Accept: 'application/json' } });
    },

    // POST, PUT o DELETE con cuerpo JSON opcional. Una respuesta 204 devuelve null.
    // La cookie de sesión viaja sola: mismo origen (credentials same-origin).
    enviarJson(metodo, ruta, cuerpo) {
      const opciones = { method: metodo, headers: { Accept: 'application/json' }, credentials: 'same-origin' };
      if (cuerpo !== undefined) {
        opciones.headers['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(cuerpo);
      }
      return pedir(ruta, opciones);
    },
  };
}
