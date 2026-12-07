// Caso de uso: importar un respaldo del avance (HU08). Reemplaza el avance actual por el del archivo,
// con la regla R14 aplicada, y guarda solo las diferencias con el repositorio recibido (local o remoto,
// misma interfaz). Si un guardado falla, el error sube: quien llama vuelve a leer lo guardado.
import { leerRespaldo } from '../dominio/respaldo.js';
import { normalizarEstados } from '../dominio/coherencia.js';

export const MENSAJE_RESPALDO_INVALIDO = 'El archivo no es un respaldo válido.';

export class ErrorRespaldoInvalido extends Error {
  constructor() {
    super(MENSAJE_RESPALDO_INVALIDO);
    this.name = 'ErrorRespaldoInvalido';
  }
}

// respaldo: el objeto ya leído del archivo (JSON.parse lo hace la UI).
// Devuelve { estados, importados, ignorados, pendientes }:
//   importados: cursos marcados tras importar; ignorados: códigos inexistentes o con estado no válido;
//   pendientes: cursos del archivo que R14 dejó en pendiente.
export async function importarAvance({ cursos, estadosActuales, progreso, respaldo }) {
  const leido = leerRespaldo(cursos, respaldo);
  if (!leido.valido) throw new ErrorRespaldoInvalido();
  const { estados } = normalizarEstados(cursos, leido.estados);

  const codigos = [...new Set([...Object.keys(estadosActuales), ...Object.keys(estados)])].sort();
  // Primero lo que pasa a pendiente, después lo que se marca.
  for (const codigo of codigos) {
    if (estadosActuales[codigo] && !estados[codigo]) await progreso.quitar(codigo);
  }
  for (const codigo of codigos) {
    if (estados[codigo] && estados[codigo] !== estadosActuales[codigo]) await progreso.guardar(codigo, estados[codigo]);
  }

  return {
    estados,
    importados: Object.keys(estados).length,
    ignorados: leido.ignorados,
    pendientes: Object.keys(leido.estados).filter((codigo) => !estados[codigo]).sort(),
  };
}
