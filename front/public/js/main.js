// Raíz de composición del navegador. Sprint 2: catálogo, malla, detalle y avance del invitado.
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearProgresoLocal } from './infraestructura/progreso-local.js';
import { crearMarcadorEstado } from './aplicacion/marcar-estado.js';
import { crearVistaMalla } from './ui/malla.js';
import { crearPanelDetalle } from './ui/detalle.js';

const catalogo = crearCatalogoApi(crearApiCliente());
const marcador = crearMarcadorEstado({ progreso: crearProgresoLocal() });
const panel = crearPanelDetalle({ catalogo });

async function cambiarEstado(codigo, estado) {
  const resultado = marcador.previsualizar(codigo, estado);
  vista.actualizar(await marcador.confirmar(resultado));
}

async function aprobarSemestre(semestre) {
  vista.actualizar(await marcador.aprobarSemestre(semestre));
}

const vista = crearVistaMalla({
  alSeleccionar: (codigo, tarjeta) => panel.abrir(codigo, tarjeta),
  alCambiarEstado: cambiarEstado,
  alAprobarSemestre: aprobarSemestre,
});

async function cargar() {
  vista.mostrarCargando();
  try {
    const cursos = await catalogo.listarCursos();
    vista.mostrar(cursos);
    vista.actualizar(await marcador.cargar(cursos));
  } catch (error) {
    vista.mostrarError(error.message, cargar);
  }
}

cargar();
