// Archivo: tests/utils/social/gruposVistos.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineaBase, marcarVisto, hayMensajeNuevo } from '../../../src/utils/social/gruposVistos.js';

const grupo = (id, createdAt, extra = {}) => ({ id, ultimoMensaje: createdAt ? { createdAt, contenido: 'hola', ...extra } : null });

test('lineaBase guarda el último mensaje de cada grupo y salta los que no tienen', () => {
  const base = lineaBase([grupo('a', '2026-12-21T10:00:00.000Z'), grupo('b', null)]);
  assert.deepEqual(base, { a: '2026-12-21T10:00:00.000Z' });
  assert.deepEqual(lineaBase(undefined), {});
});

test('marcarVisto solo avanza', () => {
  const v1 = marcarVisto({}, 'a', '2026-12-21T10:00:00.000Z');
  assert.equal(v1.a, '2026-12-21T10:00:00.000Z');
  assert.equal(marcarVisto(v1, 'a', '2026-12-21T09:00:00.000Z'), v1);
  assert.equal(marcarVisto(v1, 'a', '2026-12-21T11:00:00.000Z').a, '2026-12-21T11:00:00.000Z');
  assert.equal(marcarVisto(null, 'a', 'no es fecha').a, undefined);
});

test('hayMensajeNuevo', () => {
  const vistos = { a: '2026-12-21T10:00:00.000Z' };
  assert.equal(hayMensajeNuevo(grupo('a', '2026-12-21T10:00:00.000Z'), vistos), false);
  assert.equal(hayMensajeNuevo(grupo('a', '2026-12-21T10:00:05.000Z'), vistos), true);
  assert.equal(hayMensajeNuevo(grupo('b', '2026-12-21T10:00:05.000Z'), vistos), true); // grupo sin registro
  assert.equal(hayMensajeNuevo(grupo('b', null), vistos), false);
  assert.equal(hayMensajeNuevo(grupo('a', '2026-12-21T10:00:05.000Z', { eliminado: true }), vistos), false);
  assert.equal(hayMensajeNuevo(grupo('a', '2026-12-21T10:00:05.000Z'), undefined), false); // todavía cargando
});
