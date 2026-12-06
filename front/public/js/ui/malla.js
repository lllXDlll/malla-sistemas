// Vista de la malla (HU01): 10 columnas en escritorio y bloques plegables en móvil.
// Las funciones exportadas sin DOM (agruparPorSemestre, escaparHtml, textoMinimoCreditos) se prueban con node --test.

const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export const TIPOS = {
  general: { etiqueta: 'General', franja: 'border-l-type-general', insignia: 'bg-type-general-bg text-on-type-general-bg' },
  especifico: { etiqueta: 'Específico', franja: 'border-l-type-especifico', insignia: 'bg-type-especifico-bg text-on-type-especifico-bg' },
  especialidad: { etiqueta: 'Especialidad', franja: 'border-l-type-especialidad', insignia: 'bg-type-especialidad-bg text-on-type-especialidad-bg' },
};

const TIPO_DESCONOCIDO = { etiqueta: 'Curso', franja: 'border-l-light-outline', insignia: 'bg-light-surface-container text-light-on-surface-variant' };

export function tipoDe(curso) {
  return TIPOS[curso.tipo] ?? TIPO_DESCONOCIDO;
}

// Créditos de un semestre: los cursos no electivos más un solo electivo (el de más créditos),
// porque solo se puede llevar un electivo por semestre (P16 en docs/07-PENDIENTES.md).
export function agruparPorSemestre(cursos) {
  const grupos = ROMANOS.map((romano, i) => ({
    semestre: i + 1,
    romano,
    serie: 100 * Math.ceil((i + 1) / 2),
    creditos: 0,
    cursos: [],
  }));
  const electivoMayor = new Map();
  for (const curso of cursos) {
    const grupo = grupos[curso.semestre - 1];
    if (!grupo) continue;
    grupo.cursos.push(curso);
    if (curso.electivo) {
      electivoMayor.set(grupo, Math.max(electivoMayor.get(grupo) ?? 0, curso.creditos));
    } else {
      grupo.creditos += curso.creditos;
    }
  }
  for (const [grupo, creditos] of electivoMayor) grupo.creditos += creditos;
  return grupos;
}

export function escaparHtml(valor) {
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function textoMinimoCreditos(minimo) {
  return minimo > 0 ? `Mínimo ${minimo} créditos aprobados` : 'Mínimo de créditos: no tiene';
}

function tarjetaCurso(curso, enEscritorio) {
  const tipo = tipoDe(curso);
  const borde = curso.electivo ? 'border-dashed' : 'border-solid';
  const ancho = enEscritorio ? 'w-[180px]' : 'w-full';
  const extras = [
    curso.electivo ? 'Electivo' : '',
    curso.noExonerable ? 'No exonerable' : '',
  ].filter(Boolean);
  const etiquetaAccesible = [curso.codigo, curso.nombre, `${curso.creditos} créditos`, tipo.etiqueta, ...extras].join(', ');
  const insigniasExtra = extras
    .map((texto) => `<span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">${texto}</span>`)
    .join('');
  return `
    <article
      data-curso="${escaparHtml(curso.codigo)}"
      data-tipo="${escaparHtml(curso.tipo)}"
      data-electivo="${curso.electivo}"
      tabindex="0"
      aria-haspopup="dialog"
      aria-label="${escaparHtml(etiquetaAccesible)}. Ver detalle"
      class="${ancho} cursor-pointer rounded border ${borde} bg-light-surface-container-lowest border-light-outline-variant border-l-4 ${tipo.franja} p-2.5 flex flex-col gap-2 hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change"
    >
      <header class="flex items-center justify-between gap-1">
        <span class="font-mono text-mono-code text-light-on-surface">${escaparHtml(curso.codigo)}</span>
        <span class="font-label text-label-sm text-light-on-surface-variant tabular-nums">${curso.creditos} cr</span>
      </header>
      <p class="font-label text-label-md text-light-on-surface line-clamp-2 leading-snug">${escaparHtml(curso.nombre)}</p>
      <div class="flex flex-wrap items-center gap-1">
        <span class="px-1.5 py-0.5 rounded-sm ${tipo.insignia} font-label text-label-sm">${tipo.etiqueta}</span>
        ${insigniasExtra}
      </div>
    </article>`;
}

function columnaEscritorio(grupo) {
  return `
    <section aria-label="Semestre ${grupo.romano}" class="flex flex-col items-center gap-3">
      <div class="w-[180px] rounded bg-light-surface-container-low border border-light-outline-variant p-2 flex items-center justify-between gap-1">
        <h2 class="font-title text-title-md text-light-on-surface">Semestre ${grupo.romano}</h2>
        <span class="font-label text-label-sm text-light-on-surface-variant tabular-nums">${grupo.creditos} créditos</span>
      </div>
      <div class="flex flex-col gap-3">
        ${grupo.cursos.map((curso) => tarjetaCurso(curso, true)).join('')}
      </div>
    </section>`;
}

function bloqueMovil(grupo, indice) {
  return `
    <details ${indice === 0 ? 'open' : ''} class="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
      <summary class="flex items-center justify-between gap-3 px-4 py-3 bg-light-surface-container-low cursor-pointer">
        <span class="font-title text-title-md text-light-on-surface">Semestre ${grupo.romano}</span>
        <span class="font-label text-label-md text-light-on-surface-variant tabular-nums">${grupo.creditos} créditos · ${grupo.cursos.length} cursos</span>
      </summary>
      <div class="p-3 flex flex-col gap-3">
        ${grupo.cursos.map((curso) => tarjetaCurso(curso, false)).join('')}
      </div>
    </details>`;
}

export function crearVistaMalla({ documento = document, alSeleccionar }) {
  const $ = (id) => documento.getElementById(id);
  const contenido = $('malla-contenido');
  const cargando = $('estado-cargando');
  const error = $('estado-error');
  const mensajeError = $('estado-error-mensaje');
  const botonReintentar = $('btn-reintentar');
  let alReintentar = () => {};

  botonReintentar.addEventListener('click', () => alReintentar());

  const zona = $('malla');
  zona.addEventListener('click', (evento) => {
    const tarjeta = evento.target.closest('[data-curso]');
    if (tarjeta) alSeleccionar(tarjeta.dataset.curso, tarjeta);
  });
  zona.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Enter' && evento.key !== ' ') return;
    const tarjeta = evento.target.closest('[data-curso]');
    if (!tarjeta || evento.target !== tarjeta) return;
    evento.preventDefault();
    alSeleccionar(tarjeta.dataset.curso, tarjeta);
  });

  function mostrarSolo(elemento) {
    for (const otro of [contenido, cargando, error]) otro.hidden = otro !== elemento;
  }

  return {
    mostrarCargando() {
      mostrarSolo(cargando);
    },
    mostrarError(mensaje, reintentar) {
      mensajeError.textContent = mensaje;
      alReintentar = reintentar;
      mostrarSolo(error);
      botonReintentar.focus();
    },
    mostrar(cursos) {
      const grupos = agruparPorSemestre(cursos);
      $('columnas-escritorio').innerHTML = grupos.map(columnaEscritorio).join('');
      $('bloques-movil').innerHTML = grupos.map(bloqueMovil).join('');
      mostrarSolo(contenido);
    },
  };
}
