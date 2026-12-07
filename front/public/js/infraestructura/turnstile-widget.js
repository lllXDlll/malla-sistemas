// Widget de Cloudflare Turnstile en modo explícito. La clave de sitio es pública y viene en
// data-sitekey del contenedor; la clave secreta vive solo en el back (TURNSTILE_SECRET).
// Modo oscuro: el widget usa el tema activo (clase dark en <html>) y se vuelve a pintar si cambia
// (evento 'tema-cambiado' de ui/tema.js); eso reinicia la verificación.

const URL_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let carga = null;

function cargarScript() {
  if (globalThis.turnstile) return Promise.resolve(globalThis.turnstile);
  carga ??= new Promise((resolver, rechazar) => {
    const script = document.createElement('script');
    script.src = URL_SCRIPT;
    script.async = true;
    script.onload = () => resolver(globalThis.turnstile);
    script.onerror = () => rechazar(new Error('No se pudo cargar la verificación de seguridad.'));
    document.head.append(script);
  });
  return carga;
}

export function crearWidgetTurnstile(contenedor, { documento = globalThis.document } = {}) {
  let id = null;
  let api = null;
  const temaActivo = () => (documento?.documentElement.classList.contains('dark') ? 'dark' : 'light');
  const pintar = () => {
    id = api.render(contenedor, { sitekey: contenedor.dataset.sitekey, language: 'es', theme: temaActivo() });
  };
  cargarScript()
    .then((turnstile) => {
      api = turnstile;
      contenedor.replaceChildren();
      contenedor.classList.remove('border', 'border-dashed', 'bg-light-surface-container-low');
      pintar();
    })
    .catch((error) => {
      contenedor.textContent = error.message;
    });
  documento?.addEventListener('tema-cambiado', () => {
    if (!api || id === null) return;
    api.remove(id);
    pintar();
  });
  return {
    token: () => (api && id !== null ? api.getResponse(id) ?? '' : ''),
    reiniciar: () => {
      if (api && id !== null) api.reset(id);
    },
  };
}
