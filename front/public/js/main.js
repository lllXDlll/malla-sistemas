// Raíz de composición del navegador. Sprint 1: catálogo, malla y detalle (sin sesión ni progreso).
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearVistaMalla } from './ui/malla.js';
import { crearPanelDetalle } from './ui/detalle.js';

const catalogo = crearCatalogoApi(crearApiCliente());
const panel = crearPanelDetalle({ catalogo });
const vista = crearVistaMalla({ alSeleccionar: (codigo, tarjeta) => panel.abrir(codigo, tarjeta) });

async function cargar() {
  vista.mostrarCargando();
  try {
    vista.mostrar(await catalogo.listarCursos());
  } catch (error) {
    vista.mostrarError(error.message, cargar);
  }
}

cargar();
