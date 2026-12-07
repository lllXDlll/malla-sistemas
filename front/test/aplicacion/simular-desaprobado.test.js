// Simular un desaprobado (HU22): mismo resultado que un cambio real (R10), sin tocar el avance.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simularDesaprobado } from '../../public/js/aplicacion/simular-desaprobado.js';
import { crearMarcadorEstado } from '../../public/js/aplicacion/marcar-estado.js';
import { CURSOS_PRUEBA as cursos } from '../dominio/catalogo-prueba.js';

test('simular IS-482 da D16', () => {
  assert.deepEqual(simularDesaprobado({ cursos, codigo: 'IS-482' }), {
    codigo: 'IS-482',
    bloqueados: ['IS-581', 'IS-582'],
    creditos: 6,
    aristas: [{ desde: 'IS-482', hacia: 'IS-581' }, { desde: 'IS-581', hacia: 'IS-582' }],
  });
});

test('simular no escribe en el avance ni cambia los estados', async () => {
  const llamadas = [];
  const progreso = {
    async listar() { return { 'IS-482': 'aprobado', 'IS-581': 'aprobado' }; },
    async guardar(...args) { llamadas.push(['guardar', ...args]); throw new Error('no debía guardar'); },
    async quitar(...args) { llamadas.push(['quitar', ...args]); throw new Error('no debía quitar'); },
  };
  const marcador = crearMarcadorEstado({ progreso });
  await marcador.cargar(cursos);
  const resultado = simularDesaprobado({ cursos: marcador.cursos(), codigo: 'IS-482' });
  assert.deepEqual(resultado.bloqueados, ['IS-581', 'IS-582']);
  assert.deepEqual(llamadas, []);
  assert.deepEqual(marcador.estados(), { 'IS-482': 'aprobado', 'IS-581': 'aprobado' });
});
