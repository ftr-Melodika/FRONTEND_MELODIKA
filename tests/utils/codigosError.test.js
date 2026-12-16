import { test } from 'node:test';
import assert from 'node:assert';
import { esExpulsionDeGrupo, esLeccionYaCompletada } from '../../src/utils/codigosError.js';

const error403 = (message, codigo) => ({ status: 403, message, codigo });

test('esExpulsionDeGrupo: con código manda el código', () => {
  assert.strictEqual(esExpulsionDeGrupo(error403('cualquier texto', 'NO_SOS_MIEMBRO')), true);
  assert.strictEqual(esExpulsionDeGrupo(error403('Tenés que unirte al grupo para ver y enviar mensajes.', 'OTRO')), false);
});

test('esExpulsionDeGrupo: sin código se lee el texto del servidor actual', () => {
  assert.strictEqual(esExpulsionDeGrupo(error403('Tenés que unirte al grupo para ver y enviar mensajes.')), true);
  assert.strictEqual(esExpulsionDeGrupo(error403('No sos miembro de este grupo')), true);
});

test('esExpulsionDeGrupo: otros 403 y otros estados no son expulsión', () => {
  assert.strictEqual(esExpulsionDeGrupo(error403('No tienes permisos para modificar este perfil.')), false);
  assert.strictEqual(esExpulsionDeGrupo(error403('Acceso denegado')), false);
  assert.strictEqual(esExpulsionDeGrupo(error403('En este grupo solo los admins pueden enviar mensajes.')), false);
  assert.strictEqual(esExpulsionDeGrupo({ status: 500, message: 'No sos miembro de este grupo' }), false);
  assert.strictEqual(esExpulsionDeGrupo({ message: 'No se pudo conectar con el servidor.' }), false);
});

test('esLeccionYaCompletada: por código o por texto', () => {
  assert.strictEqual(esLeccionYaCompletada({ codigo: 'LECCION_YA_COMPLETADA', message: 'x' }), true);
  assert.strictEqual(esLeccionYaCompletada({ message: 'El progreso de este ejercicio ya fue registrado previamente.' }), true);
  assert.strictEqual(esLeccionYaCompletada({ message: 'Ya habías reclamado el XP de este ejercicio.' }), true);
  assert.strictEqual(esLeccionYaCompletada({ codigo: 'OTRO', message: 'ya fue registrado' }), false);
  assert.strictEqual(esLeccionYaCompletada({ message: 'La lección todavía está bloqueada.' }), false);
});
