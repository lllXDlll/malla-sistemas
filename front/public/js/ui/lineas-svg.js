// Líneas de prerrequisitos de la malla de escritorio (HU03). Se calculan desde `prerrequisitos`
// (GET /api/cursos), nunca a mano, y se redibujan cuando cambia el tamaño de la malla o de la ventana.
// En móvil no hay líneas. calcularRuta y aristasDe son puras y se prueban con node --test.

const SVG = 'http://www.w3.org/2000/svg';
const CURVA_MINIMA = 40;

const ESTILO = {
  normal: { stroke: '#94A3B8', width: '1.5', opacity: '0.7' },
  cadena: { stroke: '#0037B0', width: '2.5', opacity: '1' },
  atenuado: { stroke: '#94A3B8', width: '1.5', opacity: '0.12' },
};

const redondear = (n) => Math.round(n * 10) / 10;

// Curva cúbica del borde derecho del prerrequisito al borde izquierdo del curso, relativa al contenedor.
export function calcularRuta(origen, destino, contenedor) {
  const x1 = redondear(origen.right - contenedor.left);
  const y1 = redondear(origen.top + origen.height / 2 - contenedor.top);
  const x2 = redondear(destino.left - contenedor.left);
  const y2 = redondear(destino.top + destino.height / 2 - contenedor.top);
  const dx = redondear(Math.max(CURVA_MINIMA, (x2 - x1) / 2));
  return `M ${x1} ${y1} C ${redondear(x1 + dx)} ${y1}, ${redondear(x2 - dx)} ${y2}, ${x2} ${y2}`;
}

export function aristasDe(cursos) {
  return cursos.flatMap((curso) => curso.prerrequisitos.map((requisito) => ({ desde: requisito, hacia: curso.codigo })));
}

export function crearLineas({ documento = document, ventana = window } = {}) {
  const svg = documento.getElementById('prereq-layer');
  const contenedor = documento.getElementById('grid-stage');
  const columnas = documento.getElementById('columnas-escritorio');
  let aristas = [];
  let enCadena = null; // Set de códigos resaltados (seleccionado + antecesores + dependientes) o null.
  let pendiente = false;

  function estiloDe(arista) {
    if (!enCadena) return ESTILO.normal;
    return enCadena.has(arista.desde) && enCadena.has(arista.hacia) ? ESTILO.cadena : ESTILO.atenuado;
  }

  function redibujar() {
    svg.replaceChildren();
    if (aristas.length === 0 || columnas.offsetParent === null) return; // Móvil: sin líneas.
    const marco = contenedor.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${redondear(marco.width)} ${redondear(marco.height)}`);
    // Las líneas de la cadena se dibujan al final para quedar encima.
    const ordenadas = [...aristas].sort((a, b) => (estiloDe(a) === ESTILO.cadena) - (estiloDe(b) === ESTILO.cadena));
    for (const arista of ordenadas) {
      const origen = columnas.querySelector(`[data-curso="${arista.desde}"]`);
      const destino = columnas.querySelector(`[data-curso="${arista.hacia}"]`);
      if (!origen || !destino) continue;
      const estilo = estiloDe(arista);
      const ruta = documento.createElementNS(SVG, 'path');
      ruta.setAttribute('d', calcularRuta(origen.getBoundingClientRect(), destino.getBoundingClientRect(), marco));
      ruta.setAttribute('fill', 'none');
      ruta.setAttribute('stroke', estilo.stroke);
      ruta.setAttribute('stroke-width', estilo.width);
      ruta.setAttribute('stroke-opacity', estilo.opacity);
      ruta.dataset.desde = arista.desde;
      ruta.dataset.hacia = arista.hacia;
      ruta.dataset.resalte = estilo === ESTILO.cadena ? 'cadena' : estilo === ESTILO.atenuado ? 'atenuado' : 'ninguno';
      svg.appendChild(ruta);
    }
  }

  function programar() {
    if (pendiente) return;
    pendiente = true;
    ventana.requestAnimationFrame(() => {
      pendiente = false;
      redibujar();
    });
  }

  if (typeof ventana.ResizeObserver === 'function') new ventana.ResizeObserver(programar).observe(contenedor);
  ventana.addEventListener('resize', programar);

  return {
    dibujar(cursos) {
      aristas = aristasDe(cursos);
      programar();
    },
    redibujar: programar,
    resaltar(codigos) {
      enCadena = new Set(codigos);
      programar();
    },
    quitarResaltado() {
      enCadena = null;
      programar();
    },
  };
}
