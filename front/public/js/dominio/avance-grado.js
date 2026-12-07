// Avance hacia el grado por categoría (docs/02-DOMINIO-MALLA.md, regla R12). Función pura.
// obligatorias = cursos no electivos aprobados; electivas = electivos aprobados;
// idioma = el requisito completo si el inglés está acreditado (P04: lo marca el usuario a mano).

function logrado(cursos, estados, categoria, requisito, ingles) {
  if (categoria === 'idioma') return ingles ? { cantidad: requisito.cantidad, creditos: requisito.creditos } : { cantidad: 0, creditos: 0 };
  if (categoria !== 'obligatorias' && categoria !== 'electivas') return { cantidad: 0, creditos: 0 };
  const electivo = categoria === 'electivas';
  const aprobados = cursos.filter((curso) => estados[curso.codigo] === 'aprobado' && curso.electivo === electivo);
  return { cantidad: aprobados.length, creditos: aprobados.reduce((suma, curso) => suma + curso.creditos, 0) };
}

export function avanceGrado(cursos, estados, requisitos, { ingles = false } = {}) {
  return requisitos.map((requisito) => {
    const { cantidad, creditos } = logrado(cursos, estados, requisito.categoria, requisito, ingles);
    return {
      categoria: requisito.categoria,
      cantidad,
      cantidadRequerida: requisito.cantidad,
      creditos,
      creditosRequeridos: requisito.creditos,
      completo: cantidad >= requisito.cantidad && creditos >= requisito.creditos,
    };
  });
}
