// Raíz de composición del navegador. Sprint 2: catálogo, malla, detalle, avance del invitado y cadena.
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearProgresoLocal } from './infraestructura/progreso-local.js';
import { crearMarcadorEstado } from './aplicacion/marcar-estado.js';
import { antecesores, dependientes } from './dominio/caminos.js';
import { crearAvisoDesmarcar, crearVistaMalla } from './ui/malla.js';
import { crearPanelDetalle } from './ui/detalle.js';
import { crearLineas } from './ui/lineas-svg.js';

const catalogo = crearCatalogoApi(crearApiCliente());
const marcador = crearMarcadorEstado({ progreso: crearProgresoLocal() });
const lineas = crearLineas();
const aviso = crearAvisoDesmarcar();
let cursos = [];

function mostrarModelo(modelo) {
  vista.actualizar(modelo);
  lineas.redibujar(); // Los motivos cambian la altura de las tarjetas.
}

// HU05 y HU06: si el cambio desmarca otros cursos, se avisa antes; "Cancelar" deja todo como estaba.
async function cambiarEstado(codigo, estado, boton) {
  const resultado = marcador.previsualizar(codigo, estado);
  if (resultado.permitido && resultado.desmarcados.length > 0) {
    const continuar = await aviso.preguntar(codigo, resultado.desmarcados);
    if (!continuar) {
      boton?.focus();
      return;
    }
  }
  mostrarModelo(await marcador.confirmar(resultado));
  boton?.focus();
}

async function aprobarSemestre(semestre) {
  mostrarModelo(await marcador.aprobarSemestre(semestre));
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

const panel = crearPanelDetalle({ catalogo, alCerrar: quitarSeleccion });
const vista = crearVistaMalla({
  alSeleccionar: seleccionar,
  alCambiarEstado: cambiarEstado,
  alAprobarSemestre: aprobarSemestre,
});

async function cargar() {
  vista.mostrarCargando();
  try {
    cursos = await catalogo.listarCursos();
    vista.mostrar(cursos);
    lineas.dibujar(cursos);
    mostrarModelo(await marcador.cargar(cursos));
  } catch (error) {
    vista.mostrarError(error.message, cargar);
  }
}

cargar();
