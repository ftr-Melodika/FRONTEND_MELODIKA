import { test } from 'node:test';
import assert from 'node:assert';
import { cambiosDelRanking } from '../../../src/utils/social/ranking.js';

const actual = { nombre: 'Los Acordes', esPrivado: false };

test('sin cambios no hay nada para mandar', () => {
  assert.strictEqual(cambiosDelRanking(actual, '  Los Acordes ', false), null);
});

test('manda solo el nombre nuevo, recortado', () => {
  assert.deepStrictEqual(cambiosDelRanking(actual, ' Rockeros ', false), { nombre: 'Rockeros' });
});

test('manda solo la privacidad si el nombre no cambió', () => {
  assert.deepStrictEqual(cambiosDelRanking(actual, 'Los Acordes', true), { esPrivado: true });
});

test('un nombre vacío va como null', () => {
  assert.deepStrictEqual(cambiosDelRanking(actual, '   ', true), { nombre: null, esPrivado: true });
});
