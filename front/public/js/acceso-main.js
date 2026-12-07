// Raíz de composición de acceso.html (HU17, HU18). Si ya hay sesión, va directo a la malla.
import { crearApiCliente } from './infraestructura/api-cliente.js';
import { crearCuentasApi } from './infraestructura/cuentas-api.js';
import { crearWidgetTurnstile } from './infraestructura/turnstile-widget.js';
import { crearVistaAcceso } from './ui/acceso.js';
import { crearTemaLocal } from './infraestructura/tema-local.js';
import { montarSelectorTema } from './ui/tema.js';

// Modo oscuro: selector de tema en la barra superior (solo estilo).
montarSelectorTema(document.querySelector('[data-selector-tema]'), { repo: crearTemaLocal() });

const cuentas = crearCuentasApi(crearApiCliente());
const irALaMalla = () => location.replace('index.html');

crearVistaAcceso({
  alIniciarSesion: async (datos) => {
    await cuentas.iniciarSesion(datos);
    irALaMalla();
  },
  alRegistrar: async (datos) => {
    await cuentas.registrar(datos);
    irALaMalla();
  },
  crearTurnstile: crearWidgetTurnstile,
});

cuentas.usuarioActual().then((usuario) => {
  if (usuario) irALaMalla();
}).catch(() => {
  // Sin conexión: se queda en el formulario; el envío mostrará el error.
});
