// API pública del módulo progreso: sus rutas. Depende de catalogo (existeCurso, existenCursos) y de cuentas
// (usuarioDeSesion), siempre por sus index.js.
import { crearListarProgreso } from './application/listar-progreso.js';
import { crearGuardarEstado } from './application/guardar-estado.js';
import { crearQuitarEstado } from './application/quitar-estado.js';
import { crearImportarProgreso } from './application/importar-progreso.js';
import { crearRepositorioDesdeEntorno } from './infrastructure/repositorio-progreso-d1.js';
import { crearRutas } from './http/rutas.js';

const relojDelSistema = { ahora: () => new Date() };

export function crearModuloProgreso({
  env, catalogo, cuentas, repositorio = crearRepositorioDesdeEntorno(env), reloj = relojDelSistema,
}) {
  return {
    rutas: crearRutas({
      cuentas,
      listarProgreso: crearListarProgreso({ repositorio }),
      guardarEstado: crearGuardarEstado({ repositorio, catalogo, reloj }),
      quitarEstado: crearQuitarEstado({ repositorio }),
      importarProgreso: crearImportarProgreso({ repositorio, catalogo, reloj }),
    }),
  };
}
