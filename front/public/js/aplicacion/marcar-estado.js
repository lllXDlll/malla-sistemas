// Caso de uso: marcar el estado de los cursos (HU05, HU06). Recibe el repositorio de progreso
// por parámetro (local o remoto, misma interfaz) y aplica las reglas del dominio.
// Flujo en dos pasos: previsualizar (no guarda) y confirmar (guarda), para poder avisar antes
// de desmarcar cursos y que "Cancelar" no deje rastro.
// Si guardar falla (cuenta sin red o sesión vencida), se deshace lo ya escrito, los estados vuelven
// a los anteriores y el error se relanza para que la UI lo muestre (HU19).
// confirmar y aprobarSemestre cambian los estados antes de su primera espera: la UI puede pintar
// modelo() enseguida, sin esperar a la red, y volver a pintarlo si el guardado falla.
import { APROBADO, DESAPROBADO, creditosAprobados, evaluarMalla } from '../dominio/elegibilidad.js';
import { aplicarCambio, normalizarEstados, semestreAprobable } from '../dominio/coherencia.js';
import { caminosAlAprobar, consecuenciasAlDesaprobar } from '../dominio/caminos.js';

export function crearMarcadorEstado({ progreso }) {
  let cursos = [];
  let estados = {};

  // HU22: mientras un curso está desaprobado, sus dependientes quedan bloqueados por él (R10).
  // Por R14 ninguno de esos dependientes puede estar aprobado.
  function bloqueosPorDesaprobado() {
    const bloqueadosPor = {};
    const aristas = new Map();
    const desaprobados = cursos.map((curso) => curso.codigo).filter((codigo) => estados[codigo] === DESAPROBADO);
    for (const codigo of desaprobados) {
      const consecuencia = consecuenciasAlDesaprobar(cursos, codigo);
      for (const bloqueado of consecuencia.bloqueados) (bloqueadosPor[bloqueado] ??= []).push(codigo);
      for (const arista of consecuencia.aristas) aristas.set(`${arista.desde}>${arista.hacia}`, arista);
    }
    return { bloqueadosPor, aristasRojas: [...aristas.values()] };
  }

  function modelo() {
    const semestres = [...new Set(cursos.map((curso) => curso.semestre))];
    return {
      ...bloqueosPorDesaprobado(),
      estados: { ...estados },
      evaluaciones: evaluarMalla(cursos, estados),
      creditos: creditosAprobados(cursos, estados),
      semestresAprobables: Object.fromEntries(semestres.map((s) => [s, semestreAprobable(cursos, estados, s)])),
    };
  }

  // Lleva el repositorio de `anteriores` a `nuevos`: quita los que salieron y guarda los que cambiaron.
  // Las escrituras van una tras otra. Si una falla, se deshacen en orden inverso (también la que
  // falló, por si llegó a aplicarse) y se relanza el error. Los errores al deshacer se ignoran.
  async function persistir(anteriores, nuevos) {
    const tocados = [];
    try {
      for (const codigo of Object.keys(anteriores)) {
        if (codigo in nuevos) continue;
        tocados.push(codigo);
        await progreso.quitar(codigo);
      }
      for (const [codigo, estado] of Object.entries(nuevos)) {
        if (anteriores[codigo] === estado) continue;
        tocados.push(codigo);
        await progreso.guardar(codigo, estado);
      }
    } catch (error) {
      for (const codigo of tocados.reverse()) {
        try {
          if (codigo in anteriores) await progreso.guardar(codigo, anteriores[codigo]);
          else await progreso.quitar(codigo);
        } catch {
          // Se intenta deshacer el resto.
        }
      }
      throw error;
    }
  }

  // Cambia los estados y los guarda; si guardar falla, vuelven los anteriores y se relanza el error.
  async function cambiarA(nuevos) {
    const anteriores = estados;
    estados = { ...nuevos };
    try {
      await persistir(anteriores, estados);
    } catch (error) {
      estados = anteriores;
      throw error;
    }
  }

  return {
    async cargar(catalogo) {
      cursos = catalogo;
      const guardado = await progreso.listar();
      estados = normalizarEstados(cursos, guardado).estados;
      // Guardar la limpieza no bloquea la carga: si falla, se muestra lo normalizado y el error.
      try {
        await persistir(guardado, estados);
      } catch (error) {
        return { ...modelo(), errorGuardado: error };
      }
      return modelo();
    },

    estados() {
      return { ...estados };
    },

    modelo,

    cursos() {
      return cursos;
    },

    // HU21: lo que se abriría al aprobar `codigo`, calculado sobre los estados actuales (antes de confirmar).
    caminosAlAprobar(codigo) {
      return caminosAlAprobar(cursos, estados, codigo);
    },

    previsualizar(codigo, nuevoEstado) {
      return aplicarCambio(cursos, estados, codigo, nuevoEstado);
    },

    async confirmar(resultado) {
      if (resultado.permitido) await cambiarA(resultado.estados);
      return modelo();
    },

    async aprobarSemestre(semestre) {
      if (!semestreAprobable(cursos, estados, semestre)) return modelo();
      let nuevos = estados;
      const delSemestre = cursos
        .filter((curso) => curso.semestre === semestre && nuevos[curso.codigo] !== APROBADO)
        .map((curso) => curso.codigo)
        .sort();
      for (const codigo of delSemestre) {
        const resultado = aplicarCambio(cursos, nuevos, codigo, APROBADO);
        if (resultado.permitido) nuevos = resultado.estados;
      }
      await cambiarA(nuevos);
      return modelo();
    },
  };
}
