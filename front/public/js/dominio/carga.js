// Carga del semestre (R11, HU10, HU11, HU12). Función pura: recibe datos y devuelve datos.
// La carga es una simulación: nada de aquí se guarda.
import { evaluarMalla, indexarCursos } from './elegibilidad.js';

export const MAXIMO_NORMAL = 22;
export const MAXIMO_INVICTO = 26;
export const MINIMO = 12;

// cursos: catálogo; estados: { codigo: estado }; seleccion: códigos de la carga; invicto: casilla "Fui invicto".
// Devuelve { total, maximo, errores, avisos, noExonerables }.
// Errores en este orden: no_habilitado (uno por curso, en el orden de la carga), excede_maximo, mas_de_un_electivo.
export function validarCarga(cursos, estados, seleccion, { invicto = false } = {}) {
  const indice = indexarCursos(cursos);
  const evaluaciones = evaluarMalla(cursos, estados);
  const elegidos = seleccion.map((codigo) => indice[codigo]).filter(Boolean);
  const total = elegidos.reduce((suma, curso) => suma + curso.creditos, 0);
  const maximo = invicto ? MAXIMO_INVICTO : MAXIMO_NORMAL;
  const errores = [];
  const avisos = [];

  for (const codigo of seleccion) {
    if (evaluaciones[codigo]?.situacion !== 'habilitado') errores.push({ tipo: 'no_habilitado', curso: codigo });
  }
  if (total > maximo) errores.push({ tipo: 'excede_maximo', total, maximo });
  const electivos = elegidos.filter((curso) => curso.electivo).map((curso) => curso.codigo).sort();
  if (electivos.length > 1) errores.push({ tipo: 'mas_de_un_electivo', cursos: electivos });

  if (total < MINIMO) avisos.push({ tipo: 'bajo_minimo', total, minimo: MINIMO });

  const noExonerables = elegidos.filter((curso) => curso.noExonerable).map((curso) => curso.codigo);
  return { total, maximo, errores, avisos, noExonerables };
}
