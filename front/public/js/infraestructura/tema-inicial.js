// Aplica el tema antes del primer pintado (sin destello). Script clásico, no módulo: se carga en <head>
// de cada página antes de Tailwind. Es la única pieza que no es módulo (ver front/AGENTS.md).
// Misma regla que ui/tema.js: 'oscuro', 'claro' o 'sistema' (por defecto), guardada en malla-sistemas:tema.
(function () {
  var pref = 'sistema';
  try {
    var guardada = globalThis.localStorage.getItem('malla-sistemas:tema');
    if (guardada === 'claro' || guardada === 'oscuro') pref = guardada;
  } catch (e) { /* almacenamiento bloqueado: se usa 'sistema' */ }
  var sistemaOscuro = !!(globalThis.matchMedia && globalThis.matchMedia('(prefers-color-scheme: dark)').matches);
  var oscuro = pref === 'oscuro' || (pref === 'sistema' && sistemaOscuro);
  globalThis.document.documentElement.classList.toggle('dark', oscuro);
})();
