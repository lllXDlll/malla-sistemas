// Vista de la malla: 10 columnas en escritorio y bloques plegables en móvil (HU01), con el selector
// de estado, los motivos de bloqueo y el botón por semestre (HU05, HU09) y el resaltado de la cadena (HU03).
// Se dibuja una vez con mostrar(cursos) y luego se actualiza en el lugar con actualizar(modelo),
// para no perder el foco ni los bloques abiertos. Cada curso tiene dos tarjetas (escritorio y móvil).
// HU21 y HU22: aprobados en verde fijo, verde pasajero en los cursos que se acaban de habilitar, rojo
// mientras un curso está desaprobado y rojo de una simulación (prioridad en situacionVisual). Las funciones exportadas sin DOM se prueban con node --test.

const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export const TIPOS = {
  general: { etiqueta: 'General', franja: 'border-l-type-general', insignia: 'bg-type-general-bg text-on-type-general-bg' },
  especifico: { etiqueta: 'Específico', franja: 'border-l-type-especifico', insignia: 'bg-type-especifico-bg text-on-type-especifico-bg' },
  especialidad: { etiqueta: 'Especialidad', franja: 'border-l-type-especialidad', insignia: 'bg-type-especialidad-bg text-on-type-especialidad-bg' },
};

const TIPO_DESCONOCIDO = { etiqueta: 'Curso', franja: 'border-l-light-outline', insignia: 'bg-light-surface-container text-light-on-surface-variant' };

const ESTADOS = [
  { valor: 'pendiente', corto: 'Pend.', largo: 'Pendiente' },
  { valor: 'aprobado', corto: 'Apr.', largo: 'Aprobado' },
  { valor: 'desaprobado', corto: 'Des.', largo: 'Desaprobado' },
];

// Estilo de la tarjeta según su situación (colores de front/AGENTS.md, siempre con ícono y texto).
const ESTILOS = {
  normal: { tarjeta: 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container-low', texto: '' },
  aprobado: { tarjeta: 'bg-status-open-path-bg border-status-open-path', texto: 'text-on-status-open-path-bg' },
  desaprobado: { tarjeta: 'bg-status-retake-bg border-status-retake', texto: 'text-on-status-retake-bg' },
  bloqueado: { tarjeta: 'bg-status-locked-bg border-light-outline-variant', texto: 'text-on-status-locked-bg' },
  rojo: { tarjeta: 'bg-status-blocked-bg border-status-blocked', texto: 'text-on-status-blocked-bg' },
  habilita: { tarjeta: 'bg-status-available-bg border-status-available', texto: 'text-on-status-available-bg' },
};

const RESALTES = {
  ninguno: '',
  seleccionado: 'ring-2 ring-light-primary ring-offset-2',
  cadena: 'ring-2 ring-light-primary/40',
  atenuado: 'opacity-40',
};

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

// HU09: texto de cada motivo de bloqueo.
export function textoMotivo(motivo) {
  if (motivo.tipo === 'prerrequisito') return `Falta ${motivo.curso}`;
  return `Faltan ${motivo.faltan} créditos (mínimo ${motivo.minimo})`;
}

// "A", "A e IS-282", "A, B y C": la conjunción es "e" ante un código que empieza por I.
function enumerar(codigos) {
  if (codigos.length <= 1) return codigos.join('');
  const ultimo = codigos[codigos.length - 1];
  const conjuncion = /^i/i.test(ultimo) ? 'e' : 'y';
  return `${codigos.slice(0, -1).join(', ')} ${conjuncion} ${ultimo}`;
}

// HU06: texto del aviso antes de desmarcar cursos.
export function textoAvisoDesmarcar(codigos) {
  if (codigos.length === 1) return `Se desmarcará ${codigos[0]} porque deja de cumplir sus requisitos`;
  return `Se desmarcarán ${enumerar(codigos)} porque dejan de cumplir sus requisitos`;
}

function nombreRomano(semestre) {
  return ROMANOS[semestre - 1] ?? String(semestre);
}

function selectorEstado(curso) {
  const botones = ESTADOS.map(({ valor, corto, largo }) => `
      <button type="button" data-estado="${valor}" aria-pressed="false" aria-label="${largo}" class="py-1 font-label text-label-sm transition-colors duration-state-change">${corto}</button>`).join('');
  return `
    <div data-selector-estado role="group" aria-label="Estado de ${escaparHtml(curso.codigo)}" class="grid grid-cols-3 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">${botones}
    </div>`;
}

function claseTarjeta(curso, enEscritorio, estilo, resalte) {
  const borde = curso.electivo ? 'border-dashed' : 'border-solid';
  const ancho = enEscritorio ? 'w-[180px]' : 'w-full';
  return `${ancho} cursor-pointer rounded border ${borde} ${ESTILOS[estilo].tarjeta} border-l-4 ${tipoDe(curso).franja} p-2.5 flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition duration-state-change ${RESALTES[resalte]}`;
}

function tarjetaCurso(curso, enEscritorio) {
  const tipo = tipoDe(curso);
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
      data-vista="${enEscritorio ? 'escritorio' : 'movil'}"
      data-situacion="habilitado"
      tabindex="0"
      aria-haspopup="dialog"
      aria-label="${escaparHtml(etiquetaAccesible)}. Ver detalle"
      class="${claseTarjeta(curso, enEscritorio, 'normal', 'ninguno')}"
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
      ${selectorEstado(curso)}
      <footer data-situacion-texto hidden class="flex flex-col gap-0.5"></footer>
      <span data-resalte-texto class="sr-only"></span>
    </article>`;
}

function botonSemestre(grupo, ancho) {
  return `
    <button type="button" data-aprobar-semestre="${grupo.semestre}" aria-label="Aprobar todos los cursos del semestre ${grupo.romano}"
      class="${ancho} inline-flex items-center justify-center gap-1 px-2 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-sm hover:bg-light-surface-container disabled:text-light-on-surface-variant disabled:bg-light-surface-container-high disabled:cursor-not-allowed transition-colors duration-state-change">
      <span class="material-symbols-outlined text-xs" aria-hidden="true">check_circle</span>
      <span>Aprobar semestre</span>
    </button>`;
}

function columnaEscritorio(grupo) {
  return `
    <section aria-label="Semestre ${grupo.romano}" class="flex flex-col items-center gap-3">
      <div class="w-[180px] rounded bg-light-surface-container-low border border-light-outline-variant p-2 flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-1">
          <h2 class="font-title text-title-md text-light-on-surface">Semestre ${grupo.romano}</h2>
          <span class="font-label text-label-sm text-light-on-surface-variant tabular-nums">${grupo.creditos} créditos</span>
        </div>
        ${botonSemestre(grupo, 'w-full')}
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
        ${botonSemestre(grupo, 'self-start')}
        ${grupo.cursos.map((curso) => tarjetaCurso(curso, false)).join('')}
      </div>
    </details>`;
}

function clasesBotonEstado(valor, activo, deshabilitado) {
  if (deshabilitado) return 'bg-light-surface-container-high text-light-on-surface-variant cursor-not-allowed';
  if (!activo) return 'text-light-on-surface-variant hover:bg-light-surface-container-low';
  if (valor === 'aprobado') return 'bg-light-primary text-light-on-primary';
  if (valor === 'desaprobado') return 'bg-status-retake text-on-status-retake';
  return 'bg-light-surface-container text-light-on-surface';
}

// HU22: "Bloqueado por IS-482" o "Bloqueado por IS-481, IS-482".
export function textoBloqueadoPor(codigos) {
  return `Bloqueado por ${codigos.join(', ')}`;
}

// Estilo, líneas del pie ([ícono, texto]) y texto para lectores de pantalla de una tarjeta.
// Prioridad (design D5): rojo de la simulación, aprobado (verde fijo), rojo real, se habilita,
// desaprobado, bloqueado y normal.
//   evaluacion: de evaluarMalla; bloqueadoPor: lista de desaprobados que lo bloquean (o vacía);
//   simuladoPor: código simulado si el curso está en su bloqueo; verde: 'habilita' | null;
//   origenVerde: curso aprobado; alcanzaste: créditos si se habilitó por créditos (o null).
// HU11: un electivo con la marca opcional (R7) suma la línea "Opcional", sin cambiar el estilo.
export function situacionVisual(datos) {
  const visual = situacionBase(datos);
  if (!datos.evaluacion?.opcional) return visual;
  return { ...visual, lineas: [...visual.lineas, ['info', 'Opcional']] };
}

function situacionBase({ evaluacion, bloqueadoPor = [], simuladoPor = null, verde = null, origenVerde = null, alcanzaste = null }) {
  const motivos = evaluacion?.situacion === 'bloqueado' ? evaluacion.motivos.map((m) => ['lock', textoMotivo(m)]) : [];
  if (simuladoPor) {
    return { estilo: 'rojo', lineas: [['lock', textoBloqueadoPor([simuladoPor])]], lector: `Simulación: ${textoBloqueadoPor([simuladoPor])}.` };
  }
  if (evaluacion?.situacion === 'aprobado') return { estilo: 'aprobado', lineas: [['check_circle', 'Aprobado']], lector: '' };
  if (bloqueadoPor.length > 0) {
    return { estilo: 'rojo', lineas: [['lock', textoBloqueadoPor(bloqueadoPor)]], lector: `${textoBloqueadoPor(bloqueadoPor)}.` };
  }
  if (verde === 'habilita') {
    const lineas = [['lock_open', 'Se habilita']];
    if (alcanzaste !== null) lineas.push(['lock_open', `Alcanzaste ${alcanzaste} créditos`]);
    return { estilo: 'habilita', lineas, lector: `Se habilita al aprobar ${origenVerde}.` };
  }
  if (evaluacion?.desaprobado) return { estilo: 'desaprobado', lineas: [['replay', 'Volver a llevar']], lector: '' };
  if (motivos.length > 0) return { estilo: 'bloqueado', lineas: motivos, lector: '' };
  return { estilo: 'normal', lineas: [], lector: '' };
}

function lineaSituacion(icono, texto) {
  return `<span class="flex items-start gap-1"><span class="material-symbols-outlined text-sm shrink-0" aria-hidden="true">${icono}</span><span class="font-label text-label-sm leading-tight">${escaparHtml(texto)}</span></span>`;
}

export function crearVistaMalla({ documento = document, alSeleccionar, alCambiarEstado = () => {}, alAprobarSemestre = () => {} }) {
  const $ = (id) => documento.getElementById(id);
  const contenido = $('malla-contenido');
  const cargando = $('estado-cargando');
  const error = $('estado-error');
  const mensajeError = $('estado-error-mensaje');
  const botonReintentar = $('btn-reintentar');
  const contador = $('contador-creditos');
  let alReintentar = () => {};
  let indice = new Map();
  let modeloActual = null;
  let resaltes = new Map();
  let seleccionado = null;
  // Consecuencias pasajeras (HU21, HU22): { verdes: caminos + origen + creditos, simulacion: { codigo, bloqueados } }.
  let consecuencias = {};

  botonReintentar.addEventListener('click', () => alReintentar());

  const zona = $('malla');
  zona.addEventListener('click', (evento) => {
    const botonSemestre = evento.target.closest('[data-aprobar-semestre]');
    if (botonSemestre) {
      if (!botonSemestre.disabled) alAprobarSemestre(Number(botonSemestre.dataset.aprobarSemestre));
      return;
    }
    if (evento.target.closest('[data-selector-estado]')) {
      const boton = evento.target.closest('[data-estado]');
      const tarjeta = evento.target.closest('[data-curso]');
      if (boton && !boton.disabled && boton.getAttribute('aria-pressed') !== 'true') {
        alCambiarEstado(tarjeta.dataset.curso, boton.dataset.estado, boton);
      }
      return; // Usar el selector no selecciona la tarjeta ni abre el detalle.
    }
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

  function pintar(tarjeta) {
    const codigo = tarjeta.dataset.curso;
    const curso = indice.get(codigo);
    const evaluacion = modeloActual?.evaluaciones[codigo];
    const estado = modeloActual?.estados[codigo] ?? 'pendiente';
    const verdes = consecuencias.verdes;
    const visual = situacionVisual({
      evaluacion,
      bloqueadoPor: modeloActual?.bloqueadosPor?.[codigo] ?? [],
      simuladoPor: consecuencias.simulacion?.bloqueados.includes(codigo) ? consecuencias.simulacion.codigo : null,
      verde: verdes?.seHabilitan.includes(codigo) ? 'habilita' : null,
      origenVerde: verdes?.origen ?? null,
      alcanzaste: verdes?.porCreditos.includes(codigo) ? verdes.creditos : null,
    });
    const estilo = visual.estilo;
    const resalte = resaltes.get(codigo) ?? 'ninguno';
    const bloqueado = evaluacion?.situacion === 'bloqueado';

    tarjeta.className = claseTarjeta(curso, tarjeta.dataset.vista === 'escritorio', estilo, resalte);
    tarjeta.dataset.situacion = evaluacion?.situacion ?? 'habilitado';
    tarjeta.dataset.estadoActual = estado;
    tarjeta.dataset.resalte = resalte;

    for (const boton of tarjeta.querySelectorAll('[data-estado]')) {
      const activo = boton.dataset.estado === estado;
      boton.setAttribute('aria-pressed', String(activo));
      boton.disabled = bloqueado;
      boton.className = `py-1 font-label text-label-sm transition-colors duration-state-change ${clasesBotonEstado(boton.dataset.estado, activo, bloqueado)}`;
    }

    tarjeta.dataset.consecuencia = ['rojo', 'habilita', 'aprobado'].includes(estilo) ? estilo : 'ninguna';
    const pie = tarjeta.querySelector('[data-situacion-texto]');
    const lineas = visual.lineas.map(([icono, texto]) => lineaSituacion(icono, texto)).join('');
    pie.className = `flex flex-col gap-0.5 ${ESTILOS[estilo].texto}`;
    pie.innerHTML = lineas;
    pie.hidden = lineas === '';

    const textoResalte = tarjeta.querySelector('[data-resalte-texto]');
    const textoCadena = resalte === 'seleccionado'
      ? 'Curso seleccionado.'
      : resalte === 'cadena' ? `En la cadena de ${seleccionado}.` : '';
    textoResalte.textContent = [textoCadena, visual.lector].filter(Boolean).join(' ');
  }

  function pintarTodo() {
    for (const tarjeta of documento.querySelectorAll('#malla [data-curso]')) pintar(tarjeta);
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
      indice = new Map(cursos.map((curso) => [curso.codigo, curso]));
      const grupos = agruparPorSemestre(cursos);
      $('columnas-escritorio').innerHTML = grupos.map(columnaEscritorio).join('');
      $('bloques-movil').innerHTML = grupos.map(bloqueMovil).join('');
      mostrarSolo(contenido);
      pintarTodo();
    },
    // modelo: { estados, evaluaciones, creditos, semestresAprobables } de aplicacion/marcar-estado.js.
    actualizar(modelo) {
      modeloActual = modelo;
      if (contador) contador.textContent = `Créditos aprobados: ${modelo.creditos}`;
      for (const boton of documento.querySelectorAll('[data-aprobar-semestre]')) {
        const semestre = Number(boton.dataset.aprobarSemestre);
        boton.disabled = !modelo.semestresAprobables[semestre];
        boton.title = boton.disabled ? `No disponible: el semestre ${nombreRomano(semestre)} ya está aprobado o tiene cursos bloqueados` : '';
      }
      pintarTodo();
    },
    resaltar(codigo, cadena) {
      seleccionado = codigo;
      const enCadena = new Set(cadena);
      resaltes = new Map([...indice.keys()].map((c) => [c, c === codigo ? 'seleccionado' : enCadena.has(c) ? 'cadena' : 'atenuado']));
      pintarTodo();
    },
    quitarResaltado() {
      seleccionado = null;
      resaltes = new Map();
      pintarTodo();
    },
    // HU04: visibles es el Set de códigos que coinciden con la búsqueda (lo calcula main.js con dominio/busqueda.js)
    // o null para mostrar todo. Oculta las tarjetas que no coinciden (escritorio y móvil) y los bloques móviles
    // que quedan vacíos; las columnas de escritorio se quedan. Sin coincidencias muestra el estado sin resultados.
    filtrar(visibles = null) {
      for (const tarjeta of documento.querySelectorAll('#malla [data-curso]')) {
        tarjeta.hidden = Boolean(visibles) && !visibles.has(tarjeta.dataset.curso);
      }
      for (const bloque of documento.querySelectorAll('#bloques-movil details')) {
        bloque.hidden = Boolean(visibles) && !bloque.querySelector('[data-curso]:not([hidden])');
      }
      const sinResultados = $('estado-sin-resultados');
      if (sinResultados) sinResultados.hidden = !visibles || visibles.size > 0;
      // Las columnas no se mueven: se desplaza la malla de escritorio hasta la primera tarjeta que coincide.
      if (visibles?.size > 0) {
        documento.querySelector('#columnas-escritorio [data-curso]:not([hidden])')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
      }
    },
    // verdes: { seHabilitan, porCreditos, origen, creditos } o null (caminoAbierto no se pinta);
    // simulacion: { codigo, bloqueados } o null.
    mostrarConsecuencias({ verdes = null, simulacion = null } = {}) {
      consecuencias = { verdes, simulacion };
      pintarTodo();
    },
    quitarConsecuencias() {
      consecuencias = {};
      pintarTodo();
    },
  };
}

// HU04: buscador y chips de filtro de la malla. alCambiar({ texto, filtro }) en cada tecla o cambio de chip.
// reiniciar() vacía el buscador y vuelve a "Todos" sin llamar a alCambiar.
const CHIP_ACTIVO = 'bg-light-primary text-light-on-primary border border-light-primary';
const CHIP_INACTIVO = 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container';

export function textoResultadoBusqueda(cantidad, total) {
  if (cantidad === null) return '';
  return cantidad === 1 ? `Se muestra 1 de ${total} cursos` : `Se muestran ${cantidad} de ${total} cursos`;
}

export function crearBuscador({ documento = document, alCambiar = () => {} } = {}) {
  const entrada = documento.getElementById('search-course');
  const chips = [...documento.querySelectorAll('#filter-chips [data-filter]')];
  const resultado = documento.getElementById('resultado-busqueda');
  let filtro = 'todos';

  function pintarChips() {
    for (const chip of chips) {
      const activo = chip.dataset.filter === filtro;
      chip.setAttribute('aria-pressed', String(activo));
      chip.className = chip.className.replace(CHIP_ACTIVO, '').replace(CHIP_INACTIVO, '').trim() + ' ' + (activo ? CHIP_ACTIVO : CHIP_INACTIVO);
    }
  }
  const valor = () => ({ texto: entrada.value, filtro });

  entrada.form?.addEventListener('submit', (evento) => evento.preventDefault());
  entrada.addEventListener('input', () => alCambiar(valor()));
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      filtro = chip.dataset.filter;
      pintarChips();
      alCambiar(valor());
    });
  }
  pintarChips();

  return {
    valor,
    reiniciar() {
      entrada.value = '';
      filtro = 'todos';
      pintarChips();
    },
    // cantidad: cursos que coinciden, o null si no hay búsqueda ni filtro.
    mostrarResultado(cantidad, total) {
      resultado.textContent = textoResultadoBusqueda(cantidad, total);
    },
  };
}

// HU06: aviso antes de desmarcar cursos. preguntar() resuelve true con "Continuar" y false con
// "Cancelar" o Esc. Esc no llega al panel de detalle, que también se cierra con Esc.
export function crearAvisoDesmarcar({ documento = document } = {}) {
  const dialogo = documento.getElementById('aviso-desmarcar');
  const titulo = documento.getElementById('aviso-desmarcar-titulo');
  const texto = documento.getElementById('aviso-desmarcar-texto');
  const cancelar = documento.getElementById('aviso-desmarcar-cancelar');
  const continuar = documento.getElementById('aviso-desmarcar-continuar');
  let responder = null;

  function terminar(respuesta) {
    if (!responder) return;
    const r = responder;
    responder = null;
    if (dialogo.open) dialogo.close();
    r(respuesta);
  }

  cancelar.addEventListener('click', () => terminar(false));
  continuar.addEventListener('click', () => terminar(true));
  dialogo.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    evento.preventDefault();
    evento.stopPropagation();
    terminar(false);
  });
  dialogo.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    terminar(false);
  });

  return {
    preguntar(codigo, desmarcados) {
      titulo.textContent = `Cambiar estado de ${codigo}`;
      texto.textContent = textoAvisoDesmarcar(desmarcados);
      return new Promise((resolver) => {
        responder = resolver;
        dialogo.showModal();
        cancelar.focus();
      });
    },
  };
}
