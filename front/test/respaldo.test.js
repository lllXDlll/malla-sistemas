// Textos del respaldo en Mi avance (HU08).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOMBRE_ARCHIVO, textoInformeImportacion } from '../public/js/ui/respaldo.js';

test('textoInformeImportacion: un curso y un código ignorado', () => {
  assert.equal(textoInformeImportacion({ importados: 1, ignorados: ['XX-999'], pendientes: [] }), 'Se importó 1 curso. Se ignoraron: XX-999');
});

test('textoInformeImportacion: varios cursos sin nada ignorado', () => {
  assert.equal(textoInformeImportacion({ importados: 3, ignorados: [], pendientes: [] }), 'Se importaron 3 cursos');
  assert.equal(textoInformeImportacion({ importados: 0 }), 'Se importaron 0 cursos');
});

test('textoInformeImportacion: cursos que quedaron pendientes', () => {
  assert.equal(textoInformeImportacion({ importados: 1, ignorados: [], pendientes: ['IS-281'] }), 'Se importó 1 curso. Quedaron pendientes: IS-281');
  assert.equal(
    textoInformeImportacion({ importados: 2, ignorados: ['XX-999', 'YY-1'], pendientes: ['IS-281', 'IS-282'] }),
    'Se importaron 2 cursos. Se ignoraron: XX-999, YY-1. Quedaron pendientes: IS-281, IS-282',
  );
});

test('el archivo se llama avance-malla.json', () => {
  assert.equal(NOMBRE_ARCHIVO, 'avance-malla.json');
});
