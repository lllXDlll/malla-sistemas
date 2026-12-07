// Raíz de composición del navegador.
// Sprint 2: catálogo, malla, detalle, avance del invitado y cadena.
// Sprint 3: sesión (GET /api/me elige el avance de la cuenta o el del invitado) y aviso si un guardado falla.
// Sprint 4: verde al aprobar (HU21), rojo y aviso al desaprobar, simulación desde el detalle y "Limpiar" (HU22).
// Sprint 5: buscar y filtrar (HU04); "Limpiar" también quita la búsqueda; subir el avance del invitado (HU20).
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearCuentasApi } from './infraestructura/cuentas-api.js';
import { crearProgresoLocal } from './infraestructura/progreso-local.js';
import { crearProgresoRemoto } from './infraestructura/progreso-remoto.js';
import { crearSubidaPospuesta } from './infraestructura/subida-pospuesta.js';
import { crearMarcadorEstado } from './aplicacion/marcar-estado.js';
import { simularDesaprobado } from './aplicacion/simular-desaprobado.js';
import { contarPendientesDeSubir, subirAvance } from './aplicacion/subir-avance.js';
import { antecesores, dependientes } from './dominio/caminos.js';
import { coincideCurso, normalizarTexto } from './dominio/busqueda.js';
import { crearAvisoDesmarcar, crearBuscador, crearVistaMalla } from './ui/malla.js';
import { crearPanelDetalle } from './ui/detalle.js';
import { crearLineas } from './ui/lineas-svg.js';
import { crearAvisoGuardado, crearBarraSesion } from './ui/sesion.js';
import { crearAvisoBloqueo } from './ui/consecuencias.js';
import { crearDialogoSubida } from './ui/subir-avance.js';
import { crearTemaLocal } from './infraestructura/tema-local.js';
import { montarSelectorTema } from './ui/tema.js';
import { crearSesionLocal } from './infraestructura/sesion-local.js';

// Modo oscuro: selector de tema en la barra superior (solo estilo).
montarSelectorTema(document.querySelector('[data-selector-tema]'), { repo: crearTemaLocal() });
// Barra superior estable: estado de sesión recordado para pintar la barra desde el primer cuadro.
const recuerdo = crearSesionLocal();

const cliente = crearApiCliente();
const catalogo = crearCatalogoApi(cliente);
const cuentas = crearCuentasApi(cliente);
const lineas = crearLineas();
const aviso = crearAvisoDesmarcar();
const avisoGuardado = crearAvisoGuardado();
let cursos = [];
let marcador = null;
let remoto = null; // Avance de la cuenta, solo con sesión.
let subidaOfrecida = false;
// Consecuencias pasajeras: el verde del último curso aprobado y la simulación del detalle.
let verdes = null;
let simulacion = null;

const avisoBloqueo = crearAvisoBloqueo({
  alCerrar: ({ simulacion: eraSimulacion }) => {
    if (eraSimulacion) terminarSimulacion();
  },
});

// Sin respuesta de /api/me (por ejemplo, sin red) se sigue como invitado: la malla siempre se puede usar.
const sesion = cuentas.usuarioActual().catch(() => null);

// Pinta el verde pasajero, la simulación, el rojo real y el verde fijo de los aprobados (estos dos salen
// del modelo) en las tarjetas y en las líneas.
function pintarConsecuencias(modelo) {
  vista.mostrarConsecuencias({ verdes, simulacion });
  const rojas = new Map([...(modelo?.aristasRojas ?? []), ...(simulacion?.aristas ?? [])].map((a) => [`${a.desde}>${a.hacia}`, a]));
  const aprobados = Object.keys(modelo?.estados ?? {}).filter((codigo) => modelo.estados[codigo] === 'aprobado');
  lineas.mostrarConsecuencias({ verdes, rojas: [...rojas.values()], aprobados });
}

function mostrarModelo(modelo) {
  vista.actualizar(modelo);
  pintarConsecuencias(modelo);
  lineas.redibujar(); // Los motivos cambian la altura de las tarjetas.
}

function terminarSimulacion() {
  if (!simulacion) return;
  simulacion = null;
  if (avisoBloqueo.esSimulacion) avisoBloqueo.ocultar();
  pintarConsecuencias(marcador?.modelo());
}

// Antes de cualquier cambio de estado: se van el verde, la simulación y el aviso anterior.
function limpiarConsecuencias() {
  verdes = null;
  simulacion = null;
  avisoBloqueo.ocultar();
}

// Los cambios se guardan uno tras otro: el siguiente parte del estado ya guardado (o ya revertido).
let cola = Promise.resolve();
function enCola(tarea) {
  const resultado = cola.then(tarea);
  cola = resultado.catch(() => {});
  return resultado;
}

// HU19: la pantalla cambia enseguida; si guardar falla, vuelve al estado anterior, se quita el verde
// y se avisa. Devuelve true si se guardó.
async function guardar(cambio) {
  const guardando = cambio();
  mostrarModelo(marcador.modelo());
  try {
    mostrarModelo(await guardando);
    avisoGuardado.ocultar();
    return true;
  } catch (error) {
    verdes = null;
    mostrarModelo(marcador.modelo());
    avisoGuardado.mostrar(error);
    return false;
  }
}

// HU05 y HU06: si el cambio desmarca otros cursos, se avisa antes; "Cancelar" deja todo como estaba.
function cambiarEstado(codigo, estado, boton) {
  return enCola(async () => {
    const resultado = marcador.previsualizar(codigo, estado);
    if (resultado.permitido && resultado.desmarcados.length > 0) {
      const continuar = await aviso.preguntar(codigo, resultado.desmarcados);
      if (!continuar) {
        boton?.focus();
        return;
      }
    }
    limpiarConsecuencias();
    // HU21: lo que se abre se calcula sobre los estados de antes del cambio.
    const caminos = resultado.permitido && estado === 'aprobado' ? marcador.caminosAlAprobar(codigo) : null;
    const guardado = await guardar(() => {
      const confirmando = marcador.confirmar(resultado);
      if (caminos) verdes = { ...caminos, origen: codigo, creditos: marcador.modelo().creditos };
      return confirmando;
    });
    // HU22: el aviso sale solo en el momento de desaprobar, y solo si se guardó.
    if (guardado && resultado.permitido && estado === 'desaprobado') {
      const { bloqueados, creditos } = simularDesaprobado({ cursos, codigo });
      avisoBloqueo.mostrar({ cantidad: bloqueados.length, creditos });
    }
    boton?.focus();
  });
}

function aprobarSemestre(semestre) {
  return enCola(() => {
    limpiarConsecuencias(); // "Aprobar semestre" no muestra verde.
    return guardar(() => marcador.aprobarSemestre(semestre));
  });
}

// HU03: al seleccionar un curso se resaltan sus antecesores y dependientes.
function seleccionar(codigo, tarjeta) {
  // HU21: un clic en una tarjeta quita el verde pasajero (el de los aprobados se queda); también termina la simulación del curso anterior.
  verdes = null;
  if (simulacion) {
    simulacion = null;
    if (avisoBloqueo.esSimulacion) avisoBloqueo.ocultar();
  }
  pintarConsecuencias(marcador?.modelo());
  const cadena = [...antecesores(cursos, codigo), ...dependientes(cursos, codigo)];
  vista.resaltar(codigo, cadena);
  lineas.resaltar([codigo, ...cadena]);
  panel.abrir(codigo, tarjeta);
}

function quitarSeleccion() {
  vista.quitarResaltado();
  lineas.quitarResaltado();
  terminarSimulacion(); // Cerrar el detalle termina la simulación.
}

// HU22: "Simular desaprobado" muestra el rojo y el aviso sin cambiar ni guardar estados.
function simular(codigo) {
  if (!marcador) return;
  simulacion = simularDesaprobado({ cursos: marcador.cursos(), codigo });
  verdes = null;
  avisoBloqueo.mostrar({ cantidad: simulacion.bloqueados.length, creditos: simulacion.creditos, simulacion: true });
  pintarConsecuencias(marcador.modelo());
}

// HU04: oculta lo que no coincide con la búsqueda y el filtro, y redibuja las líneas entre tarjetas visibles.
function aplicarBusqueda() {
  if (cursos.length === 0) return; // Aún no cargó el catálogo.
  const { texto, filtro } = buscador.valor();
  const activa = normalizarTexto(texto) !== '' || filtro !== 'todos';
  const visibles = activa ? new Set(cursos.filter((curso) => coincideCurso(curso, { texto, filtro })).map((curso) => curso.codigo)) : null;
  vista.filtrar(visibles);
  buscador.mostrarResultado(visibles ? visibles.size : null, cursos.length);
  lineas.redibujar();
}

function quitarBusqueda() {
  buscador.reiniciar();
  aplicarBusqueda();
}

// "Limpiar": quita el verde pasajero, la simulación, la selección, la búsqueda y el filtro.
// El rojo real y el verde de los aprobados se quedan.
function limpiar() {
  quitarBusqueda();
  panel.cerrar();
  verdes = null;
  terminarSimulacion();
  pintarConsecuencias(marcador?.modelo());
}

// HU20: con sesión, si el navegador tiene avance de invitado, se ofrece subirlo una vez por carga.
// "Ahora no" o Esc lo posponen hasta cerrar la pestaña. Si la subida falla, lo local se conserva.
async function ofrecerSubida() {
  if (subidaOfrecida || pospuesta.estaPospuesta()) return;
  subidaOfrecida = true;
  const local = crearProgresoLocal();
  const cantidad = contarPendientesDeSubir(cursos, await local.listar());
  if (cantidad === 0) return;
  if (!(await dialogoSubida.preguntar(cantidad))) {
    pospuesta.posponer();
    return;
  }
  await enCola(async () => {
    try {
      await subirAvance({ cursos, local, remoto });
      limpiarConsecuencias();
      const modelo = await marcador.cargar(cursos);
      mostrarModelo(modelo);
      if (modelo.errorGuardado) avisoGuardado.mostrar(modelo.errorGuardado);
      else avisoGuardado.ocultar();
    } catch (error) {
      avisoGuardado.mostrar(error);
    }
  });
}

// HU18: al cerrar sesión se recarga la página, que queda en modo invitado.
async function cerrarSesion() {
  try {
    await cuentas.cerrarSesion();
  } catch {
    // Si la sesión ya había terminado (401), igual se recarga como invitado.
  }
  recuerdo.guardar(null);
  location.reload();
}

const panel = crearPanelDetalle({ catalogo, alCerrar: quitarSeleccion, alSimular: simular });
document.getElementById('btn-limpiar').addEventListener('click', limpiar);
document.getElementById('btn-quitar-filtros').addEventListener('click', () => {
  quitarBusqueda();
  document.getElementById('search-course').focus();
});
const buscador = crearBuscador({ alCambiar: aplicarBusqueda });
const barra = crearBarraSesion({ alCerrarSesion: cerrarSesion, recuerdo });
const dialogoSubida = crearDialogoSubida();
const pospuesta = crearSubidaPospuesta();
const vista = crearVistaMalla({
  alSeleccionar: seleccionar,
  alCambiarEstado: cambiarEstado,
  alAprobarSemestre: aprobarSemestre,
});

async function cargar() {
  vista.mostrarCargando();
  try {
    const usuario = await sesion;
    barra.mostrar(usuario);
    if (usuario) remoto ??= crearProgresoRemoto(cliente);
    marcador ??= crearMarcadorEstado({ progreso: remoto ?? crearProgresoLocal() });
    cursos = await catalogo.listarCursos();
    vista.mostrar(cursos);
    aplicarBusqueda(); // Reintentar redibuja las tarjetas: se vuelve a aplicar la búsqueda que hubiera.
    lineas.dibujar(cursos);
    const modelo = await marcador.cargar(cursos);
    mostrarModelo(modelo);
    if (modelo.errorGuardado) avisoGuardado.mostrar(modelo.errorGuardado);
  } catch (error) {
    vista.mostrarError(error.message, cargar);
    return;
  }
  if (remoto) ofrecerSubida();
}

cargar();
