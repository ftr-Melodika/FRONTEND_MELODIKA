import { test } from 'node:test';
import assert from 'node:assert';
import { estadoSimulado, MS_POR_NOTA, MS_SONANDO } from '../../../src/utils/tutorial/notasSimuladas.js';

test('estadoSimulado: arranca en la primera nota, todavía sin sonar', () => {
  assert.deepStrictEqual(estadoSimulado(0, 6), { indice: 0, sonando: false });
});

test('estadoSimulado: al final de cada nota suena, y después pasa a la siguiente', () => {
  assert.strictEqual(estadoSimulado(MS_POR_NOTA - MS_SONANDO - 1, 6).sonando, false);
  assert.deepStrictEqual(estadoSimulado(MS_POR_NOTA - MS_SONANDO, 6), { indice: 0, sonando: true });
  assert.deepStrictEqual(estadoSimulado(MS_POR_NOTA, 6), { indice: 1, sonando: false });
});

test('estadoSimulado: después de la última vuelve a la primera', () => {
  assert.strictEqual(estadoSimulado(MS_POR_NOTA * 5, 6).indice, 5);
  assert.strictEqual(estadoSimulado(MS_POR_NOTA * 6, 6).indice, 0);
});

test('estadoSimulado: tiempos raros o sin notas no rompen nada', () => {
  assert.deepStrictEqual(estadoSimulado(-500, 6), { indice: 0, sonando: false });
  assert.deepStrictEqual(estadoSimulado(undefined, 6), { indice: 0, sonando: false });
  assert.deepStrictEqual(estadoSimulado(1000, 0), { indice: 0, sonando: false });
});

test('estadoSimulado: se puede cambiar el ritmo', () => {
  assert.deepStrictEqual(estadoSimulado(150, 3, { msPorNota: 100, msSonando: 20 }), { indice: 1, sonando: false });
  assert.deepStrictEqual(estadoSimulado(190, 3, { msPorNota: 100, msSonando: 20 }), { indice: 1, sonando: true });
});
