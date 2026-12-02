// Pruebas de la lógica del chat de grupos. Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import { combinar, unirOrdenado, horaDe, SIN_RANKING } from './mensajesChat.js';

test('combinar: no repite mensajes con el mismo id y conserva el orden', () => {
  const resultado = combinar([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'c' }]);
  assert.deepStrictEqual(resultado.map((m) => m.id), ['a', 'b', 'c']);
});

test('combinar: listas vacías', () => {
  assert.deepStrictEqual(combinar([], []), []);
  assert.deepStrictEqual(combinar([], [{ id: 1 }]), [{ id: 1 }]);
});

test('unirOrdenado: ordena por fecha aunque lleguen mezclados y sin repetir', () => {
  const actuales = [{ id: 'b', createdAt: '2026-12-02T10:05:00Z' }];
  const pagina = [
    { id: 'c', createdAt: '2026-12-02T10:10:00Z' },
    { id: 'a', createdAt: '2026-12-02T10:00:00Z' },
    { id: 'b', createdAt: '2026-12-02T10:05:00Z' },
  ];
  assert.deepStrictEqual(unirOrdenado(actuales, pagina).map((m) => m.id), ['a', 'b', 'c']);
});

test('unirOrdenado: con la misma fecha respeta el orden en que llegaron', () => {
  const t = '2026-12-02T10:00:00Z';
  const resultado = unirOrdenado([{ id: 'x', createdAt: t }], [{ id: 'z', createdAt: t }, { id: 'y', createdAt: t }]);
  assert.deepStrictEqual(resultado.map((m) => m.id), ['x', 'z', 'y']);
});

test('horaDe: formato HH:MM y fecha inválida da texto vacío', () => {
  assert.match(horaDe(new Date(2026, 11, 2, 9, 5)), /^09:05$/);
  assert.strictEqual(horaDe('no es una fecha'), '');
  assert.strictEqual(horaDe(undefined), '');
});

test('SIN_RANKING: no está activo ni unido', () => {
  assert.strictEqual(SIN_RANKING.activo, false);
  assert.strictEqual(SIN_RANKING.unido, false);
  assert.deepStrictEqual(SIN_RANKING.participantes, []);
});
