// API pública del módulo catalogo: rutas, existeCurso(codigo) y existenCursos(codigos).
// Recibe el entorno del Worker (producción) o un repositorio ya creado (pruebas).
import { crearListarCursos } from './application/listar-cursos.js';
import { crearObtenerCurso } from './application/obtener-curso.js';
import { crearListarRequisitos } from './application/listar-requisitos.js';
import { crearExistenCursos } from './application/existen-cursos.js';
import { crearRepositorioDesdeEntorno } from './infrastructure/repositorio-cursos-d1.js';
import { crearRutas } from './http/rutas.js';

export function crearModuloCatalogo({ env, repositorio = crearRepositorioDesdeEntorno(env) }) {
  const existenCursos = crearExistenCursos({ repositorio });
  return {
    rutas: crearRutas({
      listarCursos: crearListarCursos({ repositorio }),
      obtenerCurso: crearObtenerCurso({ repositorio }),
      listarRequisitos: crearListarRequisitos({ repositorio }),
    }),
    existenCursos,
    async existeCurso(codigo) {
      return (await existenCursos([codigo])).includes(codigo);
    },
  };
}
