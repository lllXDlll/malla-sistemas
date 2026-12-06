// Raíz de composición del back (docs/01-ARQUITECTURA.md sección 3).
import { crearModuloCatalogo } from './modules/catalogo/index.js';
import { crearModuloCuentas } from './modules/cuentas/index.js';
import { crearRouter } from './shared/http/router.js';
import { errorJson } from './shared/http/respuestas.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) {
      return errorJson(404, 'no_encontrado', 'Recurso no encontrado.');
    }
    const catalogo = crearModuloCatalogo({ env });
    const cuentas = crearModuloCuentas({ env });
    const enrutar = crearRouter([...catalogo.rutas, ...cuentas.rutas]);
    return enrutar(request);
  },
};
