// Pregunta para subir el avance del invitado a la cuenta (HU20), adaptada de stitch/malla_subir_avance.
// "Ahora no" y Esc responden false; "Subir" responde true. La vista no guarda nada.

export function textoPreguntaSubida(cantidad) {
  return cantidad === 1
    ? '¿Subir tu 1 curso marcado a tu cuenta?'
    : `¿Subir tus ${cantidad} cursos marcados a tu cuenta?`;
}

export function crearDialogoSubida({ documento = document } = {}) {
  const dialogo = documento.getElementById('dialogo-subir');
  const titulo = documento.getElementById('dialogo-subir-titulo');
  const despues = documento.getElementById('btn-sync-later');
  const ahora = documento.getElementById('btn-sync-now');
  let responder = null;

  function terminar(respuesta) {
    if (!responder) return;
    const r = responder;
    responder = null;
    if (dialogo.open) dialogo.close();
    r(respuesta);
  }

  despues.addEventListener('click', () => terminar(false));
  ahora.addEventListener('click', () => terminar(true));
  dialogo.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    evento.preventDefault();
    evento.stopPropagation();
    terminar(false);
  });
  dialogo.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    terminar(false);
  });

  return {
    preguntar(cantidad) {
      titulo.textContent = textoPreguntaSubida(cantidad);
      return new Promise((resolver) => {
        responder = resolver;
        dialogo.showModal();
        ahora.focus();
      });
    },
  };
}
