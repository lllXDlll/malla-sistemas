// Raíz de composición de planificador.html (HU10, HU11, HU12). Usa la misma sesión y el mismo avance
// que la malla (progreso remoto con sesión, local sin ella), pero solo lo lee: lo normaliza con R14 en
// memoria, sin guardar la limpieza como hace la malla, y el armador no recibe ningún repositorio.
// Así el planificador nunca escribe.
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearCuentasApi } from './infraestructura/cuentas-api.js';
import { crearProgresoLocal } from './infraestructura/progreso-local.js';
import { crearProgresoRemoto } from './infraestructura/progreso-remoto.js';
import { creditosAprobados } from './dominio/elegibilidad.js';
import { normalizarEstados } from './dominio/coherencia.js';
import { crearArmadorCarga } from './aplicacion/armar-carga.js';
import { crearBarraSesion } from './ui/sesion.js';
import { crearVistaPlanificador } from './ui/planificador.js';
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
let armador = null;
let creditos = 0;

// Sin respuesta de /api/me se sigue como invitado.
const sesion = cuentas.usuarioActual().catch(() => null);

function pintar() {
  if (armador) vista.mostrar(armador.disponibles(), armador.resumen(), { creditos });
}

async function cerrarSesion() {
  try {
    await cuentas.cerrarSesion();
  } catch {
    // Si la sesión ya había terminado (401), igual se recarga como invitado.
  }
  recuerdo.guardar(null);
  location.reload();
}

const barra = crearBarraSesion({ alCerrarSesion: cerrarSesion, recuerdo });
const vista = crearVistaPlanificador({
  alAgregar: (codigo) => { armador.agregar(codigo); pintar(); },
  alQuitar: (codigo) => { armador.quitar(codigo); pintar(); },
  alCambiarInvicto: (valor) => { armador.cambiarInvicto(valor); pintar(); },
  alReintentar: () => cargar(),
});

async function cargar() {
  vista.mostrarCargando();
  try {
    const [usuario, cursos] = await Promise.all([sesion, catalogo.listarCursos()]);
    barra.mostrar(usuario);
    const progreso = usuario ? crearProgresoRemoto(cliente) : crearProgresoLocal();
    const { estados } = normalizarEstados(cursos, await progreso.listar());
    creditos = creditosAprobados(cursos, estados);
    armador = crearArmadorCarga({ cursos, estados });
    pintar();
  } catch (error) {
    vista.mostrarError(error.message);
  }
}

cargar();
