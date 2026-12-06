// Catálogo de prueba de docs/02-DOMINIO-MALLA.md sección 4.
// Los cursos ZZ-* son ficticios y solo sirven para fijar créditos aprobados.
// ht, hp, hl, serie y nombre no están en la tabla: se completan con valores válidos cualesquiera.

const FILAS = [
  // codigo, creditos, semestre, tipo, electivo, noExonerable, creditosMinimos, prerrequisitos
  ['ZZ-001', 1, 1, 'especifico', false, false, 0, []],
  ['ZZ-002', 2, 1, 'especifico', false, false, 0, []],
  ['ZZ-061', 61, 1, 'especifico', false, false, 0, []],
  ['ZZ-125', 125, 1, 'especifico', false, false, 0, []],
  ['ZZ-003', 3, 1, 'especifico', false, false, 0, []],
  ['LE-181', 3, 1, 'general', false, false, 0, []],
  ['MA-181', 5, 1, 'general', false, false, 0, []],
  ['FI-181', 3, 1, 'general', false, false, 0, []],
  ['IS-181', 3, 1, 'especifico', false, false, 0, []],
  ['IS-182', 4, 2, 'especifico', false, false, 0, []],
  ['IS-281', 3, 3, 'especifico', false, false, 0, ['IS-182']],
  ['IS-283', 3, 3, 'especifico', false, false, 0, ['IS-181']],
  ['IS-282', 4, 4, 'especifico', false, false, 0, ['IS-281']],
  ['IS-380', 4, 6, 'especialidad', false, false, 63, []],
  ['IS-386', 3, 6, 'especifico', false, false, 63, []],
  ['IS-482', 4, 8, 'especifico', false, true, 0, []],
  ['IS-882', 3, 8, 'especialidad', true, false, 126, []],
  ['IS-884', 3, 8, 'especialidad', true, false, 126, []],
  ['IS-581', 3, 9, 'especifico', false, true, 0, ['IS-482']],
  ['IS-883', 3, 9, 'especialidad', true, false, 126, []],
  ['IS-885', 3, 9, 'especialidad', true, false, 126, []],
  ['IS-582', 3, 10, 'especifico', false, true, 0, ['IS-581']],
];

export const CURSOS_PRUEBA = Object.freeze(
  FILAS.map(([codigo, creditos, semestre, tipo, electivo, noExonerable, creditosMinimos, prerrequisitos]) =>
    Object.freeze({
      codigo,
      nombre: `Curso ${codigo}`,
      creditos,
      ht: 2,
      hp: 0,
      hl: 2,
      serie: 100 * Math.ceil(semestre / 2),
      semestre,
      tipo,
      electivo,
      noExonerable,
      creditosMinimos,
      prerrequisitos: Object.freeze([...prerrequisitos]),
    }),
  ),
);
