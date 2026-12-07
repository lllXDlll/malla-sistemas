// Aviso de cursos bloqueados al desaprobar o al simular (HU22), adaptado de
// stitch/malla_consecuencia_al_desaprobar. Sale solo en el momento del cambio, nunca al cargar.
// textoAvisoBloqueo es pura y se prueba con node --test.

export function textoAvisoBloqueo({ cantidad, creditos, simulacion = false }) {
  let texto;
  if (cantidad === 0) texto = 'No se bloquea ningún curso';
  else if (cantidad === 1) texto = `Se bloquea 1 curso (${creditos} créditos)`;
  else texto = `Se bloquean ${cantidad} cursos (${creditos} créditos)`;
  return simulacion ? `Simulación: ${texto.charAt(0).toLowerCase()}${texto.slice(1)}` : texto;
}

export function crearAvisoBloqueo({ documento = document, alCerrar = () => {} } = {}) {
  const aviso = documento.getElementById('aviso-bloqueo');
  const texto = documento.getElementById('aviso-bloqueo-texto');
  const cerrar = documento.getElementById('aviso-bloqueo-cerrar');
  let simulacion = false;

  function ocultar() {
    aviso.hidden = true;
    texto.textContent = '';
  }

  cerrar.addEventListener('click', () => {
    const eraSimulacion = simulacion;
    ocultar();
    alCerrar({ simulacion: eraSimulacion });
  });

  return {
    // { cantidad, creditos, simulacion }
    mostrar(datos) {
      simulacion = Boolean(datos.simulacion);
      aviso.hidden = false; // Se muestra antes de poner el texto para que el lector de pantalla lo anuncie.
      texto.textContent = textoAvisoBloqueo(datos);
    },
    ocultar,
    get esSimulacion() {
      return !aviso.hidden && simulacion;
    },
  };
}
