// Panel de detalle de un curso (HU02). Se abre al hacer clic en una tarjeta y se cierra con Esc o Cerrar;
// al cerrar, el foco vuelve a la tarjeta que lo abrió y se avisa con alCerrar (HU03 quita la selección).
// "Simular desaprobado" (HU22) avisa con alSimular(codigo); el panel no calcula ni guarda nada.
// "Colapsar panel" lo desliza a la derecha y deja una pestaña para expandirlo; con el panel colapsado, abrir
// otro curso solo cambia el contenido y la pestaña. Cerrar (Esc, Cerrar, fondo) vuelve al estado expandido.
import { escaparHtml, textoMinimoCreditos, tipoDe } from './malla.js';

function chips(codigos, vacio, clases) {
  if (codigos.length === 0) {
    return `<p class="font-body text-body-sm text-light-on-surface-variant">${vacio}</p>`;
  }
  return `<ul class="flex flex-wrap gap-2">${codigos
    .map((codigo) => `<li class="inline-flex items-center px-3 py-1 rounded-full border font-mono text-mono-code ${clases}">${escaparHtml(codigo)}</li>`)
    .join('')}</ul>`;
}

function contenidoCurso({ curso, desbloquea }) {
  const tipo = tipoDe(curso);
  const extras = [
    curso.electivo ? 'Electivo' : '',
    curso.noExonerable ? 'No exonerable' : '',
  ].filter(Boolean)
    .map((texto) => `<span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">${texto}</span>`)
    .join('');
  return `
    <div class="flex flex-col gap-1.5">
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-2 py-0.5 rounded-sm ${tipo.insignia} font-label text-label-sm">${tipo.etiqueta}</span>
        <span class="font-label text-label-sm text-light-on-surface-variant tabular-nums">${curso.creditos} créditos</span>
        ${extras}
      </div>
      <h2 id="panel-detalle-titulo" class="font-headline text-headline-sm text-light-on-surface">
        ${escaparHtml(curso.codigo)} · ${escaparHtml(curso.nombre)}
      </h2>
      <p class="font-body text-body-sm text-light-on-surface-variant tabular-nums">
        <abbr title="Horas de teoría">HT</abbr> ${curso.ht} · <abbr title="Horas de práctica">HP</abbr> ${curso.hp} · <abbr title="Horas de laboratorio">HL</abbr> ${curso.hl}
      </p>
    </div>
    <section class="flex flex-col gap-2" aria-labelledby="panel-prerrequisitos">
      <h3 id="panel-prerrequisitos" class="font-label text-label-md text-light-on-surface-variant">Prerrequisitos</h3>
      ${chips(curso.prerrequisitos, 'Ninguno', 'bg-light-surface-container text-light-on-surface border-light-outline-variant')}
    </section>
    <section class="flex flex-col gap-2" aria-labelledby="panel-desbloquea">
      <h3 id="panel-desbloquea" class="font-label text-label-md text-light-on-surface-variant">Desbloquea</h3>
      ${chips(desbloquea, 'Ningún curso', 'bg-status-open-path-bg text-on-status-open-path-bg border-status-open-path')}
    </section>
    <div class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
      <p class="font-body text-body-sm text-light-on-surface">${textoMinimoCreditos(curso.creditosMinimos)}</p>
    </div>`;
}

export function crearPanelDetalle({ documento = document, catalogo, alCerrar = () => {}, alSimular = () => {} }) {
  const panel = documento.getElementById('panel-detalle');
  const fondo = documento.getElementById('panel-fondo');
  const cuerpo = documento.getElementById('panel-detalle-cuerpo');
  const botonesCerrar = [...documento.querySelectorAll('[data-cerrar-panel]')];
  const botonSimular = documento.querySelector('[data-simular]');
  const botonColapsar = documento.querySelector('[data-colapsar-panel]');
  const pestana = documento.getElementById('panel-pestana');
  const pestanaCodigo = documento.querySelector('[data-pestana-codigo]');
  let origen = null;
  let codigoAbierto = null;
  let peticion = 0;
  let colapsado = false;

  // Colapsado: el panel sale de la pantalla hacia la derecha (translate-x-full) y queda inert, sin fondo;
  // la pestaña del borde derecho lo vuelve a expandir. La selección y su resaltado no cambian.
  function pintarColapsado() {
    // Salir usa los tiempos surface-exit; volver, surface-enter (con reducir movimiento no hay transición).
    for (const clase of ['duration-surface-exit', 'ease-surface-exit']) panel.classList.toggle(clase, colapsado);
    for (const clase of ['duration-surface-enter', 'ease-surface-enter']) panel.classList.toggle(clase, !colapsado);
    panel.classList.toggle('translate-x-full', colapsado);
    panel.inert = colapsado;
    fondo.hidden = colapsado;
    if (pestana) pestana.hidden = !colapsado;
    botonColapsar?.setAttribute('aria-expanded', String(!colapsado));
    pestana?.setAttribute('aria-expanded', String(!colapsado));
  }

  function pintarPestana() {
    if (!pestana || !codigoAbierto) return;
    if (pestanaCodigo) pestanaCodigo.textContent = codigoAbierto;
    pestana.setAttribute('aria-label', `Expandir el detalle de ${codigoAbierto}`);
  }

  function colapsar() {
    if (panel.hidden || colapsado) return;
    colapsado = true;
    pintarColapsado();
    pestana?.focus();
  }

  function expandir() {
    if (panel.hidden || !colapsado) return;
    colapsado = false;
    pintarColapsado();
    botonColapsar?.focus();
  }

  function cerrar() {
    if (panel.hidden) return;
    panel.hidden = true;
    colapsado = false;
    pintarColapsado();
    fondo.hidden = true;
    if (pestana) pestana.hidden = true;
    peticion += 1;
    codigoAbierto = null;
    alCerrar();
    if (origen?.isConnected) origen.focus();
    origen = null;
  }

  async function abrir(codigo, tarjeta) {
    origen = tarjeta;
    codigoAbierto = codigo;
    if (botonSimular) botonSimular.setAttribute('aria-label', `Simular que ${codigo} se desaprueba, sin guardar`);
    const actual = ++peticion;
    cuerpo.innerHTML = '<p class="font-body text-body-md text-light-on-surface-variant" role="status">Cargando el curso…</p>';
    panel.setAttribute('aria-label', `Detalle del curso ${codigo}`);
    panel.hidden = false;
    pintarColapsado();
    pintarPestana();
    // Colapsado: el foco se queda en la tarjeta en la que se hizo clic.
    if (!colapsado) botonesCerrar[0]?.focus();
    try {
      const datos = await catalogo.obtenerCurso(codigo);
      if (actual !== peticion) return;
      cuerpo.innerHTML = contenidoCurso(datos);
    } catch (error) {
      if (actual !== peticion) return;
      cuerpo.innerHTML = `<p class="font-body text-body-md text-on-status-blocked-bg" role="alert">No se pudo cargar el curso: ${escaparHtml(error.message)}</p>`;
    }
  }

  for (const boton of botonesCerrar) boton.addEventListener('click', cerrar);
  botonSimular?.addEventListener('click', () => {
    if (codigoAbierto) alSimular(codigoAbierto);
  });
  botonColapsar?.addEventListener('click', colapsar);
  pestana?.addEventListener('click', expandir);
  fondo.addEventListener('click', cerrar);
  documento.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') cerrar(); // También con el panel colapsado.
  });

  return { abrir, cerrar, colapsar, expandir, estaAbierto: () => !panel.hidden, estaColapsado: () => colapsado };
}
