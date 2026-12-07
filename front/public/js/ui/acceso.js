// Vista de acceso (HU17, HU18): pestañas de ingreso y registro, envío y mensajes de error.
// No llama a la API: recibe callbacks desde acceso-main.js. El widget de Turnstile llega ya creado.

const MENSAJE_GENERICO = 'Ocurrió un error. Intenta de nuevo.';
const PESTANAS = ['login', 'registro'];

// Texto que se muestra para un error: el mensaje de la API si lo trae, o uno genérico.
export function textoError(error) {
  return typeof error?.message === 'string' && error.message !== '' && error.codigo ? error.message : MENSAJE_GENERICO;
}

// Pestaña que queda activa al pulsar una tecla sobre la pestaña actual (patrón de pestañas WAI-ARIA).
export function pestanaPorTecla(actual, tecla) {
  const i = PESTANAS.indexOf(actual);
  if (tecla === 'ArrowRight') return PESTANAS[(i + 1) % PESTANAS.length];
  if (tecla === 'ArrowLeft') return PESTANAS[(i - 1 + PESTANAS.length) % PESTANAS.length];
  if (tecla === 'Home') return PESTANAS[0];
  if (tecla === 'End') return PESTANAS[PESTANAS.length - 1];
  return null;
}

const CLASES_ACTIVA = ['bg-light-surface-container-lowest', 'text-light-primary', 'border-light-primary'];
const CLASES_INACTIVA = ['text-light-on-surface-variant', 'border-transparent'];

function pintarMensaje(contenedor, texto) {
  contenedor.replaceChildren();
  if (!texto) return;
  const caja = document.createElement('div');
  caja.className = 'rounded bg-status-blocked-bg border border-status-blocked px-3 py-2.5 flex items-center gap-2 text-on-status-blocked-bg';
  const icono = document.createElement('span');
  icono.className = 'material-symbols-outlined text-lg shrink-0';
  icono.setAttribute('aria-hidden', 'true');
  icono.textContent = 'error';
  const span = document.createElement('span');
  span.className = 'font-body text-body-sm';
  span.textContent = texto;
  caja.append(icono, span);
  contenedor.append(caja);
}

export function crearVistaAcceso({ alIniciarSesion, alRegistrar, crearTurnstile }) {
  const pestanas = Object.fromEntries([...document.querySelectorAll('[data-pestana]')].map((b) => [b.dataset.pestana, b]));
  const formularios = Object.fromEntries([...document.querySelectorAll('[data-formulario]')].map((f) => [f.dataset.formulario, f]));
  let activa = 'login';
  let turnstile = null;

  function activar(nombre, { enfocar = false } = {}) {
    activa = nombre;
    for (const clave of PESTANAS) {
      const es = clave === nombre;
      const boton = pestanas[clave];
      boton.setAttribute('aria-selected', String(es));
      boton.tabIndex = es ? 0 : -1;
      CLASES_ACTIVA.forEach((c) => boton.classList.toggle(c, es));
      CLASES_INACTIVA.forEach((c) => boton.classList.toggle(c, !es));
      formularios[clave].hidden = !es;
    }
    if (enfocar) pestanas[nombre].focus();
    // Turnstile se dibuja la primera vez que se ve el registro (no se dibuja bien en un panel oculto).
    if (nombre === 'registro' && !turnstile) {
      turnstile = crearTurnstile(formularios.registro.querySelector('[data-turnstile]'));
    }
  }

  for (const [clave, boton] of Object.entries(pestanas)) {
    boton.addEventListener('click', () => activar(clave));
    boton.addEventListener('keydown', (evento) => {
      const siguiente = pestanaPorTecla(activa, evento.key);
      if (siguiente) {
        evento.preventDefault();
        activar(siguiente, { enfocar: true });
      }
    });
  }

  async function enviar(formulario, accion, alFallar) {
    const boton = formulario.querySelector('[data-enviar]');
    const mensaje = formulario.querySelector('[data-mensaje]');
    pintarMensaje(mensaje, '');
    boton.disabled = true;
    formulario.setAttribute('aria-busy', 'true');
    try {
      await accion();
    } catch (error) {
      formulario.elements.password.value = '';
      pintarMensaje(mensaje, textoError(error));
      alFallar?.();
    } finally {
      boton.disabled = false;
      formulario.removeAttribute('aria-busy');
    }
  }

  formularios.login.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const f = formularios.login;
    enviar(f, () => alIniciarSesion({ email: f.elements.email.value, password: f.elements.password.value }));
  });

  formularios.registro.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const f = formularios.registro;
    enviar(
      f,
      () => alRegistrar({
        nombre: f.elements.nombre.value,
        email: f.elements.email.value,
        password: f.elements.password.value,
        turnstileToken: turnstile?.token() ?? '',
      }),
      () => turnstile?.reiniciar(), // Cada token de Turnstile sirve una sola vez.
    );
  });

  // Abrir directamente el registro con acceso.html#registro.
  activar(location.hash === '#registro' ? 'registro' : 'login');
}
