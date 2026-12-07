// Raíz de composición del navegador.
// Sprint 2: catálogo, malla, detalle, avance del invitado y cadena.
// Sprint 3: sesión (GET /api/me elige el avance de la cuenta o el del invitado) y aviso si un guardado falla.
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearCuentasApi } from './infraestructura/cuentas-api.js';
import { crearProgresoLocal } from './infraestructura/progreso-local.js';
import { crearProgresoRemoto } from './infraestructura/progreso-remoto.js';
import { crearMarcadorEstado } from './aplicacion/marcar-estado.js';
import { antecesores, dependientes } from './dominio/caminos.js';
import { crearAvisoDesmarcar, crearVistaMalla } from './ui/malla.js';
import { crearPanelDetalle } from './ui/detalle.js';
import { crearLineas } from './ui/lineas-svg.js';
import { crearAvisoGuardado, crearBarraSesion } from './ui/sesion.js';

const cliente = crearApiCliente();
const catalogo = crearCatalogoApi(cliente);
const cuentas = crearCuentasApi(cliente);
const lineas = crearLineas();
const aviso = crearAvisoDesmarcar();
const avisoGuardado = crearAvisoGuardado();
let cursos = [];
let marcador = null;

// Sin respuesta de /api/me (por ejemplo, sin red) se sigue como invitado: la malla siempre se puede usar.
const sesion = cuentas.usuarioActual().catch(() => null);

function mostrarModelo(modelo) {
  vista.actualizar(modelo);
  lineas.redibujar(); // Los motivos cambian la altura de las tarjetas.
}

// Los cambios se guardan uno tras otro: el siguiente parte del estado ya guardado (o ya revertido).
let cola = Promise.resolve();
function enCola(tarea) {
  const resultado = cola.then(tarea);
  cola = resultado.catch(() => {});
  return resultado;
}

// HU19: la pantalla cambia enseguida; si guardar falla, vuelve al estado anterior y se avisa.
async function guardar(cambio) {
  const guardando = cambio();
  mostrarModelo(marcador.modelo());
  try {
    mostrarModelo(await guardando);
    avisoGuardado.ocultar();
  } catch (error) {
    mostrarModelo(marcador.modelo());
    avisoGuardado.mostrar(error);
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
    await guardar(() => marcador.confirmar(resultado));
    boton?.focus();
  });
}

function aprobarSemestre(semestre) {
  return enCola(() => guardar(() => marcador.aprobarSemestre(semestre)));
}

// HU03: al seleccionar un curso se resaltan sus antecesores y dependientes.
function seleccionar(codigo, tarjeta) {
  const cadena = [...antecesores(cursos, codigo), ...dependientes(cursos, codigo)];
  vista.resaltar(codigo, cadena);
  lineas.resaltar([codigo, ...cadena]);
  panel.abrir(codigo, tarjeta);
}

function quitarSeleccion() {
  vista.quitarResaltado();
  lineas.quitarResaltado();
}

// HU18: al cerrar sesión se recarga la página, que queda en modo invitado.
async function cerrarSesion() {
  try {
    await cuentas.cerrarSesion();
  } catch {
    // Si la sesión ya había terminado (401), igual se recarga como invitado.
  }
  location.reload();
}

const panel = crearPanelDetalle({ catalogo, alCerrar: quitarSeleccion });
const barra = crearBarraSesion({ alCerrarSesion: cerrarSesion });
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
    marcador ??= crearMarcadorEstado({ progreso: usuario ? crearProgresoRemoto(cliente) : crearProgresoLocal() });
    cursos = await catalogo.listarCursos();
    vista.mostrar(cursos);
    lineas.dibujar(cursos);
    const modelo = await marcador.cargar(cursos);
    mostrarModelo(modelo);
    if (modelo.errorGuardado) avisoGuardado.mostrar(modelo.errorGuardado);
  } catch (error) {
    vista.mostrarError(error.message, cargar);
  }
}

cargar();
