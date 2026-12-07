// Raíz de composición de acceso.html (HU17, HU18). Si ya hay sesión, va directo a la malla.
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCuentasApi } from './infraestructura/cuentas-api.js';
import { crearWidgetTurnstile } from './infraestructura/turnstile-widget.js';
import { crearVistaAcceso } from './ui/acceso.js';
import { crearTemaLocal } from './infraestructura/tema-local.js';
import { montarSelectorTema } from './ui/tema.js';
import { crearSesionLocal } from './infraestructura/sesion-local.js';

// Modo oscuro: selector de tema en la barra superior (solo estilo).
montarSelectorTema(document.querySelector('[data-selector-tema]'), { repo: crearTemaLocal() });

const cuentas = crearCuentasApi(crearApiCliente());
const recuerdo = crearSesionLocal();
// Recuerda el usuario antes de ir a la malla, para que su barra lo muestre desde el primer cuadro.
const irALaMalla = (usuario) => {
  recuerdo.guardar(usuario);
  location.replace('index.html');
};

crearVistaAcceso({
  alIniciarSesion: async (datos) => {
    irALaMalla(await cuentas.iniciarSesion(datos));
  },
  alRegistrar: async (datos) => {
    irALaMalla(await cuentas.registrar(datos));
  },
  crearTurnstile: crearWidgetTurnstile,
});

cuentas.usuarioActual().then((usuario) => {
  if (usuario) irALaMalla(usuario);
}).catch(() => {
  // Sin conexión: se queda en el formulario; el envío mostrará el error.
});
