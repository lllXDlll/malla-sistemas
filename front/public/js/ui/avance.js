// Vista de "Mi avance" (HU07). textoBarra es pura; crearVistaAvance solo toca el DOM de avance.html.

const TITULOS = { obligatorias: 'Obligatorias', electivas: 'Electivas', idioma: 'Idioma' };

// Texto, porcentaje (0 a 100, entero) y si la categoría está completa.
export function textoBarra(fila) {
  const proporcion = fila.creditosRequeridos > 0 ? Math.min(fila.creditos / fila.creditosRequeridos, 1) : (fila.completo ? 1 : 0);
  const porcentaje = Math.round(proporcion * 100);
  const creditos = `${fila.creditos} de ${fila.creditosRequeridos} créditos`;
  const texto = fila.categoria === 'idioma' ? creditos : `${fila.cantidad} de ${fila.cantidadRequerida} cursos · ${creditos}`;
  return {
    titulo: TITULOS[fila.categoria] ?? fila.categoria,
    texto,
    porcentaje,
    completo: fila.completo,
    etiqueta: fila.completo ? 'Completo' : `${porcentaje}%`,
  };
}

const CLASES_TARJETA = {
  normal: 'bg-light-surface-container-lowest border-light-outline-variant',
  completo: 'bg-status-available-bg border-status-available',
};

export function crearVistaAvance({ documento = document, alReintentar = () => {}, alCambiarIngles = () => {} } = {}) {
  const $ = (id) => documento.getElementById(id);
  const cargando = $('avance-cargando');
  const error = $('avance-error');
  const contenido = $('avance-contenido');
  const casilla = $('chk-idioma');
  $('btn-reintentar').addEventListener('click', () => alReintentar());
  casilla.addEventListener('change', () => alCambiarIngles(casilla.checked));

  function mostrarSolo(elemento) {
    for (const otro of [cargando, error, contenido]) otro.hidden = otro !== elemento;
  }

  function pintarTarjeta(fila) {
    const tarjeta = documento.querySelector(`[data-categoria="${fila.categoria}"]`);
    if (!tarjeta) return;
    const { texto, porcentaje, completo } = textoBarra(fila);
    const base = tarjeta.className.replace(CLASES_TARJETA.normal, '').replace(CLASES_TARJETA.completo, '').trim();
    tarjeta.className = `${base} ${completo ? CLASES_TARJETA.completo : CLASES_TARJETA.normal}`;
    tarjeta.dataset.completo = String(completo);
    tarjeta.querySelector('[data-avance-porcentaje]').textContent = `${porcentaje}%`;
    tarjeta.querySelector('[data-avance-porcentaje]').hidden = completo;
    tarjeta.querySelector('[data-avance-completo]').hidden = !completo;
    tarjeta.querySelector('[data-avance-texto]').textContent = texto;
    const barra = tarjeta.querySelector('[role="progressbar"]');
    barra.setAttribute('aria-valuenow', String(fila.creditos));
    barra.setAttribute('aria-valuemax', String(fila.creditosRequeridos));
    barra.setAttribute('aria-valuetext', texto);
    const relleno = tarjeta.querySelector('[data-avance-relleno]');
    relleno.style.width = `${porcentaje}%`;
    relleno.classList.toggle('bg-status-available', completo);
    relleno.classList.toggle('bg-light-primary', !completo);
  }

  return {
    mostrarCargando() {
      mostrarSolo(cargando);
    },
    mostrarError(mensaje) {
      $('avance-error-mensaje').textContent = mensaje;
      mostrarSolo(error);
    },
    mostrar(filas, { creditos, ingles }) {
      for (const fila of filas) pintarTarjeta(fila);
      $('contador-creditos').textContent = `Créditos aprobados: ${creditos}`;
      casilla.checked = ingles;
      mostrarSolo(contenido);
    },
  };
}
