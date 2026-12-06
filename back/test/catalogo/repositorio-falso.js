// Repositorio en memoria con la misma interfaz que el repositorio D1 del catálogo.
// Cuenta las llamadas para comprobar cuántas consultas haría cada caso de uso.

export const CURSOS_PRUEBA = [
  { codigo: 'IS-282', nombre: 'Programación orientada a objetos', creditos: 4, ht: 2, hp: 2, hl: 2, serie: 200, semestre: 4, tipo: 'especifico', electivo: false, noExonerable: false, creditosMinimos: 0, prerrequisitos: ['IS-281'] },
  { codigo: 'LE-181', nombre: 'Comunicación oral y escrita', creditos: 3, ht: 2, hp: 2, hl: 0, serie: 100, semestre: 1, tipo: 'general', electivo: false, noExonerable: false, creditosMinimos: 0, prerrequisitos: [] },
  { codigo: 'IS-281', nombre: 'Estructuras de datos fundamentales y algoritmos', creditos: 3, ht: 2, hp: 0, hl: 2, serie: 200, semestre: 3, tipo: 'especifico', electivo: false, noExonerable: false, creditosMinimos: 0, prerrequisitos: ['IS-182'] },
  { codigo: 'IS-182', nombre: 'Algoritmos y solución de problemas', creditos: 4, ht: 2, hp: 2, hl: 2, serie: 100, semestre: 2, tipo: 'especifico', electivo: false, noExonerable: false, creditosMinimos: 0, prerrequisitos: [] },
  { codigo: 'IS-381', nombre: 'Modelamiento de datos', creditos: 4, ht: 2, hp: 2, hl: 2, serie: 300, semestre: 5, tipo: 'especialidad', electivo: false, noExonerable: false, creditosMinimos: 0, prerrequisitos: ['IS-281'] },
  { codigo: 'IS-286', nombre: 'Modelado y análisis de software', creditos: 4, ht: 2, hp: 2, hl: 2, serie: 200, semestre: 4, tipo: 'especialidad', electivo: false, noExonerable: false, creditosMinimos: 0, prerrequisitos: ['IS-281'] },
  { codigo: 'IS-181', nombre: 'Fundamentos de sistemas de información', creditos: 3, ht: 2, hp: 0, hl: 2, serie: 100, semestre: 1, tipo: 'especifico', electivo: false, noExonerable: false, creditosMinimos: 0, prerrequisitos: [] },
];

export const REQUISITOS_PRUEBA = [
  { categoria: 'obligatorias', cantidad: 56, creditos: 202 },
  { categoria: 'electivas', cantidad: 3, creditos: 9 },
  { categoria: 'idioma', cantidad: 1, creditos: 6 },
];

export function crearRepositorioFalso({ cursos = CURSOS_PRUEBA, requisitos = REQUISITOS_PRUEBA, fallo } = {}) {
  const llamadas = [];
  const registrar = (nombre, ...args) => {
    llamadas.push({ nombre, args });
    if (fallo) throw fallo;
  };
  return {
    llamadas,
    async listarCursos() {
      registrar('listarCursos');
      return cursos.map((c) => ({ ...c }));
    },
    async obtenerCurso(codigo) {
      registrar('obtenerCurso', codigo);
      const curso = cursos.find((c) => c.codigo === codigo);
      return curso ? { ...curso } : null;
    },
    async listarDesbloquea(codigo) {
      registrar('listarDesbloquea', codigo);
      return cursos.filter((c) => c.prerrequisitos.includes(codigo)).map((c) => c.codigo).sort();
    },
    async listarRequisitos() {
      registrar('listarRequisitos');
      return requisitos.map((r) => ({ ...r }));
    },
    async existenCursos(codigos) {
      registrar('existenCursos', codigos);
      return cursos.filter((c) => codigos.includes(c.codigo)).map((c) => c.codigo);
    },
  };
}
