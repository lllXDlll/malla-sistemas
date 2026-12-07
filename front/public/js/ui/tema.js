// Selector de tema (modo oscuro): "Claro", "Oscuro" o "Sistema" en la barra superior de cada página.
// Solo cambia el estilo: pone o quita la clase dark en <html> y los colores salen de /css/tema.css.
// Barra superior estable: el selector viene escrito en el HTML y este módulo solo lo conecta (lo crea si el
// contenedor está vacío). La opción activa la pinta css/tema.css según <html data-tema-pref>, que ya pone
// js/infraestructura/pintado-inicial.js antes del primer pintado; aquí se mantiene al día con aria-pressed.
// La preferencia se guarda con el repositorio que recibe (infraestructura/tema-local.js). Con "Sistema"
// sigue a prefers-color-scheme mientras la página está abierta. Emite 'tema-cambiado' en el documento
// con detail { tema: 'claro' | 'oscuro' } cada vez que cambia el tema aplicado.

const OPCIONES = [
  { valor: 'claro', texto: 'Claro', icono: 'light_mode' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'dark_mode' },
  { valor: 'sistema', texto: 'Sistema', icono: 'contrast' },
];
const CLASES_BOTON = 'inline-flex items-center gap-1 px-2 py-1 rounded-sm font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container';

// Tema que se ve según la preferencia y lo que pide el sistema operativo.
export function resolverTema(preferencia, sistemaOscuro) {
  if (preferencia === 'oscuro') return 'oscuro';
  if (preferencia === 'claro') return 'claro';
  return sistemaOscuro ? 'oscuro' : 'claro';
}

export function aplicarTema(documento, tema) {
  documento.documentElement.classList.toggle('dark', tema === 'oscuro');
}

const consultaDelNavegador = () => globalThis.matchMedia?.('(prefers-color-scheme: dark)') ?? null;

// Mismo marcado que traen las páginas (ver test/barra-superior.test.js); solo para un contenedor vacío.
function crearBotones(contenedor, documento) {
  const grupo = documento.createElement('div');
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-label', 'Tema');
  grupo.className = 'flex items-center gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant';
  const botones = OPCIONES.map(({ valor, texto, icono }) => {
    const boton = documento.createElement('button');
    boton.type = 'button';
    boton.dataset.tema = valor;
    boton.setAttribute('aria-label', texto);
    boton.title = `Tema ${texto.toLowerCase()}`;
    boton.className = CLASES_BOTON;
    boton.innerHTML = `<span class="material-symbols-outlined text-base" aria-hidden="true">${icono}</span><span class="hidden sm:inline">${texto}</span>`;
    grupo.appendChild(boton);
    return boton;
  });
  contenedor.replaceChildren(grupo);
  return botones;
}

export function montarSelectorTema(contenedor, { repo, documento = document, media = consultaDelNavegador() } = {}) {
  let preferencia = repo.leer();
  let temaAplicado = null;

  const botones = [...contenedor.querySelectorAll('[data-tema]')];
  if (botones.length === 0) botones.push(...crearBotones(contenedor, documento));
  for (const boton of botones) boton.addEventListener('click', () => elegir(boton.dataset.tema));

  function pintarBotones() {
    documento.documentElement.dataset.temaPref = preferencia;
    for (const boton of botones) boton.setAttribute('aria-pressed', String(boton.dataset.tema === preferencia));
  }

  function actualizar() {
    const tema = resolverTema(preferencia, Boolean(media?.matches));
    aplicarTema(documento, tema);
    pintarBotones();
    if (tema !== temaAplicado) {
      const anterior = temaAplicado;
      temaAplicado = tema;
      if (anterior !== null) documento.dispatchEvent(new CustomEvent('tema-cambiado', { detail: { tema } }));
    }
  }

  function elegir(valor) {
    repo.guardar(valor);
    preferencia = repo.leer();
    actualizar();
  }

  media?.addEventListener?.('change', () => {
    if (preferencia === 'sistema') actualizar();
  });
  actualizar();

  return { elegir, preferencia: () => preferencia, tema: () => temaAplicado };
}
