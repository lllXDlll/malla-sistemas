// Verificación de Turnstile en el back (siteverify). Cualquier fallo cuenta como token rechazado.

const URL_SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function crearVerificadorTurnstile({ secreto, fetch: fetchImpl = (...args) => globalThis.fetch(...args) }) {
  return {
    async verificar(token, ip) {
      if (!secreto || typeof token !== 'string' || token === '') return false;
      try {
        const formulario = new FormData();
        formulario.append('secret', secreto);
        formulario.append('response', token);
        if (ip) formulario.append('remoteip', ip);
        const respuesta = await fetchImpl(URL_SITEVERIFY, { method: 'POST', body: formulario });
        if (!respuesta.ok) return false;
        const resultado = await respuesta.json();
        return resultado?.success === true;
      } catch {
        return false;
      }
    },
  };
}

// Punto de entrada desde la raíz de composición: el secreto solo se lee aquí.
export function crearVerificadorDesdeEntorno(env) {
  return crearVerificadorTurnstile({ secreto: env.TURNSTILE_SECRET });
}
