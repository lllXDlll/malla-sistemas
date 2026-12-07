// Caso de uso: armar la carga del semestre (HU10, HU11, HU12). Simulación pura en memoria:
// no recibe ningún repositorio de progreso, así que no puede guardar nada.
import { evaluarMalla } from '../dominio/elegibilidad.js';
import { validarCarga } from '../dominio/carga.js';

export function crearArmadorCarga({ cursos, estados }) {
  const evaluaciones = evaluarMalla(cursos, estados);
  const ordenados = [...cursos].sort((a, b) => a.semestre - b.semestre || a.codigo.localeCompare(b.codigo));
  const indice = Object.fromEntries(cursos.map((curso) => [curso.codigo, curso]));
  let seleccion = [];
  let invicto = false;

  return {
    // Cursos que se pueden llevar (habilitados, también los desaprobados) y que no están en la carga.
    disponibles() {
      return ordenados
        .filter((curso) => evaluaciones[curso.codigo].situacion === 'habilitado' && !seleccion.includes(curso.codigo))
        .map((curso) => ({ curso, opcional: evaluaciones[curso.codigo].opcional, desaprobado: evaluaciones[curso.codigo].desaprobado }));
    },
    agregar(codigo) {
      if (indice[codigo] && !seleccion.includes(codigo)) seleccion = [...seleccion, codigo];
    },
    quitar(codigo) {
      seleccion = seleccion.filter((elegido) => elegido !== codigo);
    },
    cambiarInvicto(valor) {
      invicto = Boolean(valor);
    },
    // Salida de validarCarga más los cursos elegidos (en el orden en que se agregaron) e invicto.
    resumen() {
      return {
        ...validarCarga(cursos, estados, seleccion, { invicto }),
        elegidos: seleccion.map((codigo) => indice[codigo]),
        invicto,
      };
    },
  };
}
