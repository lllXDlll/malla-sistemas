// Widget de Cloudflare Turnstile en modo explícito. La clave de sitio es pública y viene en
// data-sitekey del contenedor; la clave secreta vive solo en el back (TURNSTILE_SECRET).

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

export function crearWidgetTurnstile(contenedor) {
  let id = null;
  let api = null;
  cargarScript()
    .then((turnstile) => {
      api = turnstile;
      contenedor.replaceChildren();
      contenedor.classList.remove('border', 'border-dashed', 'bg-light-surface-container-low');
      id = turnstile.render(contenedor, { sitekey: contenedor.dataset.sitekey, language: 'es' });
    })
    .catch((error) => {
      contenedor.textContent = error.message;
    });
  return {
    token: () => (api && id !== null ? api.getResponse(id) ?? '' : ''),
    reiniciar: () => {
      if (api && id !== null) api.reset(id);
    },
  };
}
