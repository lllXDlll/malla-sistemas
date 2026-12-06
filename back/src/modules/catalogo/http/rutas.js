// Rutas HTTP del catálogo (docs/04-API.md, sección Catálogo).
import { json } from '../../../shared/http/respuestas.js';

export function crearRutas({ listarCursos, obtenerCurso, listarRequisitos }) {
  return [
    { metodo: 'GET', patron: '/api/cursos', manejador: async () => json(await listarCursos()) },
    {
      metodo: 'GET',
      patron: '/api/cursos/:codigo',
      manejador: async (_request, { parametros }) => json(await obtenerCurso(parametros.codigo)),
    },
    { metodo: 'GET', patron: '/api/requisitos', manejador: async () => json(await listarRequisitos()) },
  ];
}
