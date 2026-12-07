// Raíz de composición de avance.html (HU07, HU08). Usa la misma sesión y el mismo avance que la malla:
// progreso remoto con sesión, local sin ella, normalizado por crearMarcadorEstado (R14).
// HU08: exportar descarga el avance; importar lo reemplaza guardando solo las diferencias.
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCatalogoApi } from './infraestructura/catalogo-api.js';
import { crearCuentasApi } from './infraestructura/cuentas-api.js';
import { crearProgresoLocal } from './infraestructura/progreso-local.js';
import { crearProgresoRemoto } from './infraestructura/progreso-remoto.js';
import { crearInglesLocal } from './infraestructura/ingles-local.js';
import { crearMarcadorEstado } from './aplicacion/marcar-estado.js';
import { avanceGrado } from './dominio/avance-grado.js';
import { creditosAprobados } from './dominio/elegibilidad.js';
import { crearRespaldo } from './dominio/respaldo.js';
import { importarAvance, ErrorRespaldoInvalido } from './aplicacion/importar-avance.js';
import { avisoDeGuardado, crearBarraSesion } from './ui/sesion.js';
import { crearVistaRespaldo, textoInformeImportacion } from './ui/respaldo.js';
import { crearVistaAvance } from './ui/avance.js';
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
const ingles = crearInglesLocal();
let datos = null;
let progreso = null;
let marcador = null;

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
  recuerdo.guardar(null);
  location.reload();
}

const barra = crearBarraSesion({ alCerrarSesion: cerrarSesion, recuerdo });
const vista = crearVistaAvance({
  alReintentar: () => cargar(),
  alCambiarIngles: (valor) => {
    ingles.guardar(valor);
    pintar();
  },
});

// Si un guardado falla a mitad de la importación, se vuelve a leer lo que quedó guardado.
async function importar(respaldo) {
  try {
    const resultado = await importarAvance({ cursos: datos.cursos, estadosActuales: datos.estados, progreso, respaldo });
    datos = { ...datos, estados: resultado.estados, creditos: creditosAprobados(datos.cursos, resultado.estados) };
    pintar();
    vistaRespaldo.mostrarInforme(textoInformeImportacion(resultado));
  } catch (error) {
    if (error instanceof ErrorRespaldoInvalido) {
      vistaRespaldo.mostrarError(error.message);
      return;
    }
    const modelo = await marcador.cargar(datos.cursos).catch(() => null);
    if (modelo) {
      datos = { ...datos, estados: marcador.estados(), creditos: modelo.creditos };
      pintar();
    }
    const { texto } = avisoDeGuardado(error);
    vistaRespaldo.mostrarError(`No se pudo importar todo el avance. ${texto} Se muestra lo que quedó guardado.`);
  }
}

const vistaRespaldo = crearVistaRespaldo({
  alExportar: () => crearRespaldo(datos?.estados ?? {}),
  alImportar: importar,
});

async function cargar() {
  vista.mostrarCargando();
  try {
    const [usuario, cursos, requisitos] = await Promise.all([sesion, catalogo.listarCursos(), catalogo.listarRequisitos()]);
    barra.mostrar(usuario);
    progreso = usuario ? crearProgresoRemoto(cliente) : crearProgresoLocal();
    marcador = crearMarcadorEstado({ progreso });
    const modelo = await marcador.cargar(cursos);
    datos = { cursos, estados: marcador.estados(), requisitos, creditos: modelo.creditos };
    pintar();
    vistaRespaldo.mostrar();
  } catch (error) {
    vista.mostrarError(error.message);
  }
}

cargar();
