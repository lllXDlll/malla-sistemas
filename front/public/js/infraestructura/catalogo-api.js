// Acceso al catálogo por la API (docs/04-API.md, sección Catálogo).

export function crearCatalogoApi(cliente) {
  return {
    async listarCursos() {
      const { cursos } = await cliente.obtenerJson('/api/cursos');
      return cursos;
    },
    async obtenerCurso(codigo) {
      return cliente.obtenerJson(`/api/cursos/${encodeURIComponent(codigo)}`);
    },
    // Requisitos de grado por categoría (HU07): [{ categoria, cantidad, creditos }].
    async listarRequisitos() {
      const { requisitos } = await cliente.obtenerJson('/api/requisitos');
      return requisitos;
    },
  };
}
