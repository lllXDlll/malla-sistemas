// Caso de uso: marcar el estado de los cursos (HU05, HU06). Recibe el repositorio de progreso
// por parámetro (local o remoto, misma interfaz) y aplica las reglas del dominio.
// Flujo en dos pasos: previsualizar (no guarda) y confirmar (guarda), para poder avisar antes
// de desmarcar cursos y que "Cancelar" no deje rastro.
import { APROBADO, creditosAprobados, evaluarMalla } from '../dominio/elegibilidad.js';
import { aplicarCambio, normalizarEstados, semestreAprobable } from '../dominio/coherencia.js';

export function crearMarcadorEstado({ progreso }) {
  let cursos = [];
  let estados = {};

  function modelo() {
    const semestres = [...new Set(cursos.map((curso) => curso.semestre))];
    return {
      estados: { ...estados },
      evaluaciones: evaluarMalla(cursos, estados),
      creditos: creditosAprobados(cursos, estados),
      semestresAprobables: Object.fromEntries(semestres.map((s) => [s, semestreAprobable(cursos, estados, s)])),
    };
  }

  // Lleva el repositorio de `anteriores` a `nuevos`: guarda los que cambiaron de valor y quita los que salieron.
  async function persistir(anteriores, nuevos) {
    for (const codigo of Object.keys(anteriores)) {
      if (!(codigo in nuevos)) await progreso.quitar(codigo);
    }
    for (const [codigo, estado] of Object.entries(nuevos)) {
      if (anteriores[codigo] !== estado) await progreso.guardar(codigo, estado);
    }
  }

  return {
    async cargar(catalogo) {
      cursos = catalogo;
      const guardado = await progreso.listar();
      estados = normalizarEstados(cursos, guardado).estados;
      await persistir(guardado, estados);
      return modelo();
    },

    estados() {
      return { ...estados };
    },

    previsualizar(codigo, nuevoEstado) {
      return aplicarCambio(cursos, estados, codigo, nuevoEstado);
    },

    async confirmar(resultado) {
      if (resultado.permitido) {
        const anteriores = estados;
        estados = { ...resultado.estados };
        await persistir(anteriores, estados);
      }
      return modelo();
    },

    async aprobarSemestre(semestre) {
      if (!semestreAprobable(cursos, estados, semestre)) return modelo();
      const anteriores = estados;
      let nuevos = estados;
      const delSemestre = cursos
        .filter((curso) => curso.semestre === semestre && nuevos[curso.codigo] !== APROBADO)
        .map((curso) => curso.codigo)
        .sort();
      for (const codigo of delSemestre) {
        const resultado = aplicarCambio(cursos, nuevos, codigo, APROBADO);
        if (resultado.permitido) nuevos = resultado.estados;
      }
      estados = nuevos;
      await persistir(anteriores, estados);
      return modelo();
    },
  };
}
