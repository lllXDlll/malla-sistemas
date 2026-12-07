// Raíz de composición de avance.html (HU07). Usa la misma sesión y el mismo avance que la malla:
// progreso remoto con sesión, local sin ella, normalizado por crearMarcadorEstado (R14).
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearCuentasApi } from './infraestructura/cuentas-api.js';
import { crearProgresoLocal } from './infraestructura/progreso-local.js';
import { crearProgresoRemoto } from './infraestructura/progreso-remoto.js';
import { crearInglesLocal } from './infraestructura/ingles-local.js';
import { crearMarcadorEstado } from './aplicacion/marcar-estado.js';
import { avanceGrado } from './dominio/avance-grado.js';
import { crearBarraSesion } from './ui/sesion.js';
import { crearVistaAvance } from './ui/avance.js';

const cliente = crearApiCliente();
const catalogo = crearCatalogoApi(cliente);
const cuentas = crearCuentasApi(cliente);
const ingles = crearInglesLocal();
let datos = null;

// Sin respuesta de /api/me se sigue como invitado.
const sesion = cuentas.usuarioActual().catch(() => null);

function pintar() {
  if (!datos) return;
  const filas = avanceGrado(datos.cursos, datos.estados, datos.requisitos, { ingles: ingles.leer() });
  vista.mostrar(filas, { creditos: datos.creditos, ingles: ingles.leer() });
}

async function cerrarSesion() {
  try {
    await cuentas.cerrarSesion();
  } catch {
    // Si la sesión ya había terminado (401), igual se recarga como invitado.
  }
  location.reload();
}

const barra = crearBarraSesion({ alCerrarSesion: cerrarSesion });
const vista = crearVistaAvance({
  alReintentar: () => cargar(),
  alCambiarIngles: (valor) => {
    ingles.guardar(valor);
    pintar();
  },
});

async function cargar() {
  vista.mostrarCargando();
  try {
    const [usuario, cursos, requisitos] = await Promise.all([sesion, catalogo.listarCursos(), catalogo.listarRequisitos()]);
    barra.mostrar(usuario);
    const marcador = crearMarcadorEstado({ progreso: usuario ? crearProgresoRemoto(cliente) : crearProgresoLocal() });
    const modelo = await marcador.cargar(cursos);
    datos = { cursos, estados: marcador.estados(), requisitos, creditos: modelo.creditos };
    pintar();
  } catch (error) {
    vista.mostrarError(error.message);
  }
}

cargar();
