import { test } from 'node:test';
import assert from 'node:assert';
import { ubicarTitulo } from '../../src/utils/encabezado.js';

const base = { ancho: 800, izquierda: 42, separacion: 12 };

test('ubicarTitulo: si entra, el título queda en el centro exacto aunque los lados midan distinto', () => {
  const { left } = ubicarTitulo({ ...base, derecha: 250, centro: 120 });
  assert.strictEqual(left, (800 - 120) / 2);
});

test('ubicarTitulo: el título puede ocupar como mucho lo que queda entre los dos lados', () => {
  const { anchoMaximo } = ubicarTitulo({ ...base, derecha: 250, centro: 120 });
  assert.strictEqual(anchoMaximo, 800 - 42 - 250 - 24);
});

test('ubicarTitulo: si en el centro tapa los botones de la derecha, se corre lo mínimo a la izquierda', () => {
  const { left } = ubicarTitulo({ ...base, derecha: 360, centro: 140 });
  assert.strictEqual(left, 800 - 360 - 12 - 140);
});

test('ubicarTitulo: nunca se mete debajo del botón del menú', () => {
  const { left } = ubicarTitulo({ ...base, derecha: 0, centro: 780 });
  assert.strictEqual(left, 42 + 12);
});

test('ubicarTitulo: el lado izquierdo (menú y saludo) llega hasta el título, pero nunca menos que el menú', () => {
  assert.strictEqual(ubicarTitulo({ ...base, derecha: 250, centro: 120 }).anchoIzquierda, 340 - 12);
  assert.strictEqual(ubicarTitulo({ ...base, derecha: 0, centro: 780 }).anchoIzquierda, 42);
});
