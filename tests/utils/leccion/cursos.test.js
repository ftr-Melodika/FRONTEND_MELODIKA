import { test } from 'node:test';
import assert from 'node:assert';
import { cursoPendiente, cursoDestacado } from '../../../src/utils/leccion/cursos.js';

const terminado = { id: 'a', desbloqueado: true, completado: true };
const enMarcha = { id: 'b', desbloqueado: true, completado: false };
const siguiente = { id: 'c', desbloqueado: true, completado: false };
const bloqueado = { id: 'd', desbloqueado: false, completado: false };

test('el pendiente es el primero desbloqueado sin terminar', () => {
  assert.strictEqual(cursoPendiente([terminado, enMarcha, siguiente, bloqueado]), enMarcha);
  assert.strictEqual(cursoDestacado([terminado, enMarcha, siguiente, bloqueado]), enMarcha);
});

test('con todo lo desbloqueado terminado no hay pendiente y se destaca el primero desbloqueado', () => {
  const otroTerminado = { id: 'e', desbloqueado: true, completado: true };
  assert.strictEqual(cursoPendiente([terminado, otroTerminado, bloqueado]), null);
  assert.strictEqual(cursoDestacado([terminado, otroTerminado, bloqueado]), terminado);
});

test('sin cursos desbloqueados no hay ninguno', () => {
  assert.strictEqual(cursoPendiente([bloqueado]), null);
  assert.strictEqual(cursoDestacado([bloqueado]), null);
  assert.strictEqual(cursoDestacado([]), null);
});
