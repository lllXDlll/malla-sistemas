// Prepara <html> antes del primer pintado, para que la barra superior salga en su forma final (sin destello
// ni saltos). Script clásico, no módulo: se carga en <head> de cada página antes de Tailwind. Es la única
// pieza que no es módulo (ver front/AGENTS.md).
// - Tema: misma regla que ui/tema.js ('oscuro', 'claro' o 'sistema' por defecto, en malla-sistemas:tema).
//   Pone la clase dark y data-tema-pref (css/tema.css marca con él la opción activa del selector).
// - Sesión recordada: misma clave que infraestructura/sesion-local.js (malla-sistemas:sesion). Pone
//   data-sesion="usuario|invitado" y, con sesión, --sesion-nombre como cadena CSS; css/tema.css muestra con
//   eso el bloque de sesión correcto. GET /api/me lo confirma o lo corrige después (ui/sesion.js).
(function () {
  var html = globalThis.document.documentElement;
  var leer = function (clave) {
    try {
      return globalThis.localStorage.getItem(clave);
    } catch (e) {
      return null; // almacenamiento bloqueado: valores por defecto
    }
  };

  var pref = leer('malla-sistemas:tema');
  if (pref !== 'claro' && pref !== 'oscuro') pref = 'sistema';
  var sistemaOscuro = !!(globalThis.matchMedia && globalThis.matchMedia('(prefers-color-scheme: dark)').matches);
  html.classList.toggle('dark', pref === 'oscuro' || (pref === 'sistema' && sistemaOscuro));
  html.dataset.temaPref = pref;

  var nombre = null;
  try {
    var sesion = JSON.parse(leer('malla-sistemas:sesion') || 'null');
    if (sesion && typeof sesion.nombre === 'string' && sesion.nombre) nombre = sesion.nombre;
  } catch (e) { /* valor inválido: invitado */ }
  html.dataset.sesion = nombre ? 'usuario' : 'invitado';
  if (nombre) {
    var cadena = '"' + nombre.replace(/[\\"]/g, '\\$&').replace(/[\r\n\f]+/g, ' ') + '"';
    html.style.setProperty('--sesion-nombre', cadena);
  }
})();
