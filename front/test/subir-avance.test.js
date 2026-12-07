// Texto de la pregunta para subir el avance del invitado (HU20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoPreguntaSubida } from '../public/js/ui/subir-avance.js';

test('textoPreguntaSubida: plural y singular', () => {
  assert.equal(textoPreguntaSubida(5), '¿Subir tus 5 cursos marcados a tu cuenta?');
  assert.equal(textoPreguntaSubida(1), '¿Subir tu 1 curso marcado a tu cuenta?');
});
