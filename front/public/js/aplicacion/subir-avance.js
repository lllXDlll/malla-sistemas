// Caso de uso: subir el avance del invitado a la cuenta al iniciar sesión (HU20).
// Junta los dos avances (en los cursos repetidos manda la cuenta), aplica R14 y envía solo los cursos
// nuevos que siguen marcados. El back no revisa coherencia: por eso se normaliza aquí.
import { normalizarEstados } from '../dominio/coherencia.js';

// Cursos del invitado que se ofrecerían subir: los marcados que quedan tras R14.
export function contarPendientesDeSubir(cursos, local) {
  return Object.keys(normalizarEstados(cursos, local).estados).length;
}

// local: progreso-local (listar, vaciar). remoto: progreso-remoto (listar, importar).
// Si importar falla, el error sube y lo local se conserva.
export async function subirAvance({ cursos, local, remoto }) {
  const [delInvitado, deLaCuenta] = await Promise.all([local.listar(), remoto.listar()]);
  const { estados } = normalizarEstados(cursos, { ...delInvitado, ...deLaCuenta });
  const filas = Object.entries(estados)
    .filter(([codigo]) => !deLaCuenta[codigo])
    .map(([codigo, estado]) => ({ codigo, estado }));
  if (filas.length > 0) await remoto.importar(filas);
  await local.vaciar();
  return { enviados: filas.length };
}
