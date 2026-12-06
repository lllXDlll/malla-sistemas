// Raíz de composición del back (mínima: tarea 1.3).
function noEncontrado() {
  return new Response(
    JSON.stringify({ error: { codigo: 'no_encontrado', mensaje: 'Recurso no encontrado.' } }),
    { status: 404, headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
}

export default {
  async fetch() {
    return noEncontrado();
  },
};
