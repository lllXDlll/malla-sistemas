// Barra de sesión (HU18) y aviso de guardado fallido (HU19) de la malla.

export const MENSAJE_SESION_TERMINADA = 'Tu sesión terminó. Inicia sesión otra vez.';
export const MENSAJE_GUARDADO_FALLIDO = 'No se pudo guardar el cambio. Intenta de nuevo.';

// Texto del aviso y si lleva enlace a acceso.html: 401 = sesión terminada; cualquier otro, fallo genérico.
export function avisoDeGuardado(error) {
  return error?.status === 401
    ? { texto: MENSAJE_SESION_TERMINADA, enlaceAcceso: true }
    : { texto: MENSAJE_GUARDADO_FALLIDO, enlaceAcceso: false };
}

// recuerdo (infraestructura/sesion-local.js) guarda el estado para que la próxima página lo pinte desde el
// primer cuadro; <html data-sesion> lo usa css/tema.css antes de que este módulo quite `hidden`.
export function crearBarraSesion({ documento = document, alCerrarSesion, recuerdo = null }) {
  const invitado = documento.querySelector('[data-sesion-invitado]');
  const conUsuario = documento.querySelector('[data-sesion-usuario]');
  const nombre = documento.querySelector('[data-sesion-nombre]');
  const cerrar = documento.querySelector('[data-cerrar-sesion]');
  cerrar.addEventListener('click', async () => {
    cerrar.disabled = true;
    try {
      await alCerrarSesion();
    } finally {
      cerrar.disabled = false;
    }
  });
  return {
    mostrar(usuario) {
      invitado.hidden = Boolean(usuario);
      conUsuario.hidden = !usuario;
      nombre.textContent = usuario?.nombre ?? '';
      nombre.title = usuario?.nombre ?? '';
      documento.documentElement.dataset.sesion = usuario ? 'usuario' : 'invitado';
      recuerdo?.guardar(usuario ?? null);
    },
  };
}

export function crearAvisoGuardado({ documento = document } = {}) {
  const contenedor = documento.getElementById('aviso-guardado');
  return {
    mostrar(error) {
      const { texto, enlaceAcceso } = avisoDeGuardado(error);
      const caja = documento.createElement('div');
      caja.className = 'max-w-[1960px] mx-auto rounded bg-status-blocked-bg border border-status-blocked px-3 py-2.5 flex flex-wrap items-center gap-2 text-on-status-blocked-bg';
      const icono = documento.createElement('span');
      icono.className = 'material-symbols-outlined text-lg shrink-0';
      icono.setAttribute('aria-hidden', 'true');
      icono.textContent = 'error';
      const span = documento.createElement('span');
      span.className = 'font-body text-body-md';
      span.textContent = texto;
      caja.append(icono, span);
      if (enlaceAcceso) {
        const enlace = documento.createElement('a');
        enlace.href = 'acceso.html';
        enlace.className = 'font-label text-label-lg underline';
        enlace.textContent = 'Iniciar sesión';
        caja.append(enlace);
      }
      contenedor.replaceChildren(caja);
    },
    ocultar() {
      contenedor.replaceChildren();
    },
  };
}
