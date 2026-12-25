import { test } from 'node:test';
import assert from 'node:assert';
import { cambiosDelRanking, armarPodio, fraseDeDistancia } from '../../../src/utils/social/ranking.js';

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

const participantes = [
  { id: 'a', username: 'sofi', xp: 360 },
  { id: 'b', username: 'yo', xp: 320 },
  { id: 'c', nombre: 'Nico', xp: 320 },
];

test('el podio va 2°, 1°, 3°', () => {
  assert.deepStrictEqual(armarPodio(participantes).map((p) => p.participante.id), ['b', 'a', 'c']);
});

test('los lugares sin nadie quedan vacíos', () => {
  assert.deepStrictEqual(armarPodio(participantes.slice(0, 1)).map((p) => p.participante?.id ?? null), [null, 'a', null]);
});

test('dice cuánto te separa del de arriba', () => {
  assert.strictEqual(fraseDeDistancia(participantes, 'b'), 'Vas #2: te separan 40 XP de @sofi.');
});

test('yendo primero dice cuánto le llevás al segundo', () => {
  assert.strictEqual(fraseDeDistancia(participantes, 'a'), '¡Vas primero! Le llevás 40 XP a @yo.');
});

test('avisa el empate', () => {
  assert.strictEqual(fraseDeDistancia(participantes, 'c'), 'Empatás en XP con @yo.');
});

test('con una sola persona, o si no estás', () => {
  assert.strictEqual(fraseDeDistancia(participantes.slice(0, 1), 'a'), 'Por ahora sos la única persona en este ranking.');
  assert.strictEqual(fraseDeDistancia(participantes, 'z'), null);
});
