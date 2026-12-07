// Vista del planificador (HU10, HU11, HU12). textoMensajeCarga y tarjetaPlanificador son puras;
// crearVistaPlanificador solo toca el DOM de planificador.html. Plantillas de stitch/planificador_de_matr_cula.
import { escaparHtml, tipoDe } from './malla.js';

// Texto de un error o aviso de validarCarga (dominio/carga.js).
export function textoMensajeCarga(mensaje) {
  switch (mensaje.tipo) {
    case 'excede_maximo': return `Excede el máximo de ${mensaje.maximo}`;
    case 'bajo_minimo': return `Por debajo del mínimo de ${mensaje.minimo} créditos`;
    case 'no_habilitado': return `${mensaje.curso} no está habilitado`;
    case 'mas_de_un_electivo': return 'Solo puedes llevar un electivo por semestre';
    default: return '';
  }
}

const ETIQUETA = 'px-1.5 py-0.5 rounded-sm font-label text-label-sm';

// Tarjeta de un curso. accion: 'agregar' (lista de la izquierda) o 'quitar' (la carga).
// En la lista se marca "Opcional"; en la carga, "No exonerable".
export function tarjetaPlanificador(curso, { accion, opcional = false }) {
  const tipo = tipoDe(curso);
  const codigo = escaparHtml(curso.codigo);
  const etiquetas = [
    `<span class="${ETIQUETA} ${tipo.insignia}">${escaparHtml(tipo.etiqueta)}</span>`,
    accion === 'agregar' && opcional ? `<span data-opcional class="${ETIQUETA} bg-light-surface-container text-light-on-surface-variant">Opcional</span>` : '',
    accion === 'quitar' && curso.noExonerable ? `<span data-no-exonerable class="${ETIQUETA} bg-light-surface-container text-light-on-surface-variant">No exonerable</span>` : '',
  ].join('');
  const boton = accion === 'agregar'
    ? { texto: 'Agregar', clases: 'border-light-primary text-light-primary hover:bg-light-surface-container-low' }
    : { texto: 'Quitar', clases: 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low' };
  return `
    <article data-curso="${codigo}" class="rounded border border-light-outline-variant border-l-4 ${tipo.franja} bg-light-surface-container-lowest p-3 flex items-center justify-between gap-3">
      <div class="flex flex-col gap-1 min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-mono text-mono-code text-light-on-surface">${codigo}</span>
          <span class="font-label text-label-sm text-light-on-surface-variant tabular-nums">${curso.creditos} cr</span>
          ${etiquetas}
        </div>
        <p class="font-body text-body-md text-light-on-surface truncate" title="${escaparHtml(curso.nombre)}">${escaparHtml(curso.nombre)}</p>
      </div>
      <button data-accion="${accion}" data-codigo="${codigo}" type="button" aria-label="${boton.texto} ${codigo} ${escaparHtml(curso.nombre)}"
        class="shrink-0 px-3 py-1.5 rounded border bg-light-surface-container-lowest font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${boton.clases}">${boton.texto}</button>
    </article>`;
}

export function crearVistaPlanificador({ documento = document, alAgregar, alQuitar, alCambiarInvicto, alReintentar }) {
  const $ = (id) => documento.getElementById(id);
  const cargando = $('planificador-cargando');
  const error = $('planificador-error');
  const contenido = $('planificador-contenido');
  const disponibles = $('available-list');
  const carga = $('selected-list');
  const invicto = $('chk-invicto');

  $('btn-reintentar').addEventListener('click', () => alReintentar());
  invicto.addEventListener('change', () => alCambiarInvicto(invicto.checked));

  // Tras agregar o quitar, el botón pulsado desaparece: el foco pasa al botón que ocupa su lugar en la misma lista.
  function alPulsar(lista, accion, manejador, titulo) {
    lista.addEventListener('click', (evento) => {
      const boton = evento.target.closest(`[data-accion="${accion}"]`);
      if (!boton) return;
      const posicion = [...lista.querySelectorAll('[data-accion]')].indexOf(boton);
      manejador(boton.dataset.codigo);
      const botones = lista.querySelectorAll('[data-accion]');
      (botones[Math.min(posicion, botones.length - 1)] ?? $(titulo)).focus();
    });
  }
  alPulsar(disponibles, 'agregar', alAgregar, 'heading-available');
  alPulsar(carga, 'quitar', alQuitar, 'heading-selected');

  function mostrarSolo(elemento) {
    for (const otro of [cargando, error, contenido]) otro.hidden = otro !== elemento;
  }

  function mensaje(id, textos) {
    const region = $(id);
    region.hidden = textos.length === 0;
    region.querySelector('[data-texto]').textContent = textos.join(' · ');
  }

  return {
    mostrarCargando() {
      mostrarSolo(cargando);
    },
    mostrarError(texto) {
      $('planificador-error-mensaje').textContent = texto;
      mostrarSolo(error);
    },
    // lista: armador.disponibles(); resumen: armador.resumen(); creditos: créditos aprobados.
    mostrar(lista, resumen, { creditos }) {
      disponibles.innerHTML = lista.map(({ curso, opcional }) => tarjetaPlanificador(curso, { accion: 'agregar', opcional })).join('');
      $('available-empty').hidden = lista.length > 0;
      carga.innerHTML = resumen.elegidos.map((curso) => tarjetaPlanificador(curso, { accion: 'quitar' })).join('');
      $('empty-state').hidden = resumen.elegidos.length > 0;
      invicto.checked = resumen.invicto;
      $('summary-total').textContent = `Total: ${resumen.total} créditos`;
      $('summary-max').textContent = `Máximo: ${resumen.maximo}`;
      $('contador-creditos').textContent = `Créditos aprobados: ${creditos}`;
      const de = (tipo) => resumen.errores.filter((e) => e.tipo === tipo).map(textoMensajeCarga);
      mensaje('alert-max', de('excede_maximo'));
      mensaje('alert-course', de('no_habilitado'));
      mensaje('alert-electivo', de('mas_de_un_electivo'));
      // Como en Stitch, el aviso del mínimo solo aparece cuando la carga ya tiene cursos.
      mensaje('alert-min', resumen.elegidos.length > 0 ? resumen.avisos.map(textoMensajeCarga) : []);
      mostrarSolo(contenido);
    },
  };
}
