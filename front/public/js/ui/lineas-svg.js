// Líneas de prerrequisitos de la malla de escritorio (HU03). Se calculan desde `prerrequisitos`
// (GET /api/cursos), nunca a mano, y se redibujan cuando cambia el tamaño de la malla o de la ventana.
// En móvil no hay líneas. calcularRuta, aristasDe y estiloArista son puras y se prueban con node --test.
// HU21 y HU22: las líneas que salen de un curso aprobado son verdes siempre; las que llegan a un curso que se
// acaba de habilitar, verde gruesa (pasajera); y las bloqueadas por un desaprobado o una simulación, rojas
// discontinuas. Los colores son variables CSS de /css/tema.css (cambian con el modo oscuro).

const SVG = 'http://www.w3.org/2000/svg';
const CURVA_MINIMA = 40;

export const ESTILO = {
  normal: { stroke: 'var(--linea-normal)', width: '1.5', opacity: '0.7' },
  cadena: { stroke: 'var(--linea-cadena)', width: '2.5', opacity: '1' },
  atenuado: { stroke: 'var(--linea-normal)', width: '1.5', opacity: '0.12' },
  habilita: { stroke: 'var(--linea-habilita)', width: '4', opacity: '1' },
  aprobada: { stroke: 'var(--linea-aprobada)', width: '3', opacity: '1' },
  bloqueo: { stroke: 'var(--linea-bloqueo)', width: '2', opacity: '1', dash: '6 4' },
};

const clave = (arista) => `${arista.desde}>${arista.hacia}`;

// Estilo de una arista. Con un curso seleccionado, lo que no une dos cursos de su cadena se atenúa siempre,
// como sus tarjetas. Después, prioridad: rojo, se habilita (pasajero), sale de un aprobado (fijo) y, con
// selección, cadena; sin selección, normal.
// consecuencias: { verdes: { seHabilitan, aristas } | null, rojas: [aristas], aprobados: [códigos] }; enCadena: Set o null.
export function estiloArista(arista, { verdes = null, rojas = [], aprobados = [] } = {}, enCadena = null) {
  if (enCadena && !(enCadena.has(arista.desde) && enCadena.has(arista.hacia))) return 'atenuado';
  if (rojas.some((roja) => clave(roja) === clave(arista))) return 'bloqueo';
  if (verdes?.seHabilitan.includes(arista.hacia) && verdes.aristas.some((verde) => clave(verde) === clave(arista))) return 'habilita';
  if (aprobados.includes(arista.desde)) return 'aprobada';
  return enCadena ? 'cadena' : 'normal';
}

const redondear = (n) => Math.round(n * 10) / 10;

// HU04: una arista se dibuja solo si sus dos tarjetas existen y no están ocultas por la búsqueda.
export function extremosVisibles(origen, destino) {
  return Boolean(origen && destino) && !origen.hidden && !destino.hidden;
}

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
  let consecuencias = {};
  let pendiente = false;

  const ENCIMA = new Set(['cadena', 'aprobada', 'habilita', 'bloqueo']);

  function redibujar() {
    svg.replaceChildren();
    if (aristas.length === 0 || columnas.offsetParent === null) return; // Móvil: sin líneas.
    const marco = contenedor.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${redondear(marco.width)} ${redondear(marco.height)}`);
    // Las líneas resaltadas o coloreadas se dibujan al final para quedar encima.
    const conEstilo = aristas.map((arista) => ({ arista, nombre: estiloArista(arista, consecuencias, enCadena) }));
    conEstilo.sort((a, b) => ENCIMA.has(a.nombre) - ENCIMA.has(b.nombre));
    for (const { arista, nombre } of conEstilo) {
      const origen = columnas.querySelector(`[data-curso="${arista.desde}"]`);
      const destino = columnas.querySelector(`[data-curso="${arista.hacia}"]`);
      if (!extremosVisibles(origen, destino)) continue;
      const estilo = ESTILO[nombre];
      const ruta = documento.createElementNS(SVG, 'path');
      ruta.setAttribute('d', calcularRuta(origen.getBoundingClientRect(), destino.getBoundingClientRect(), marco));
      ruta.setAttribute('fill', 'none');
      ruta.style.stroke = estilo.stroke; // var() solo es fiable en la propiedad CSS, no en el atributo.
      ruta.setAttribute('stroke-width', estilo.width);
      ruta.setAttribute('stroke-opacity', estilo.opacity);
      if (estilo.dash) ruta.setAttribute('stroke-dasharray', estilo.dash);
      ruta.dataset.desde = arista.desde;
      ruta.dataset.hacia = arista.hacia;
      ruta.dataset.resalte = nombre === 'normal' ? 'ninguno' : nombre;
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
    // { verdes: caminos de caminosAlAprobar o null, rojas: aristas bloqueadas (reales y simuladas), aprobados: códigos }.
    mostrarConsecuencias(nuevas) {
      consecuencias = nuevas ?? {};
      programar();
    },
    quitarConsecuencias() {
      consecuencias = {};
      programar();
    },
  };
}
