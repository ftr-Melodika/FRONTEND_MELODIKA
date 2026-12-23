import { test } from 'node:test';
import assert from 'node:assert';
import { interpolarHueco, caminoConHueco } from '../../../src/utils/tutorial/hueco.js';

const pantalla = { ancho: 900, alto: 400 };

test('interpolarHueco: en 0 está en el origen, en 1 en el destino y en 0.5 a mitad de camino', () => {
  const desde = { x: 0, y: 0, ancho: 100, alto: 40 };
  const hacia = { x: 200, y: 100, ancho: 300, alto: 80 };
  assert.deepStrictEqual(interpolarHueco(desde, hacia, 0), desde);
  assert.deepStrictEqual(interpolarHueco(desde, hacia, 1), hacia);
  assert.deepStrictEqual(interpolarHueco(desde, hacia, 0.5), { x: 100, y: 50, ancho: 200, alto: 60 });
});

test('interpolarHueco: sin origen (el primer hueco) va directo al destino', () => {
  const hacia = { x: 10, y: 20, ancho: 30, alto: 40 };
  assert.strictEqual(interpolarHueco(null, hacia, 0.3), hacia);
});

test('caminoConHueco: sin hueco tapa la pantalla entera', () => {
  assert.strictEqual(caminoConHueco(pantalla, null, 12), 'M0 0H900V400H0Z');
});

test('caminoConHueco: recorta un rectángulo con las esquinas redondeadas', () => {
  const camino = caminoConHueco(pantalla, { x: 100, y: 50, ancho: 200, alto: 60 }, 12);
  assert.ok(camino.startsWith('M0 0H900V400H0Z'));
  assert.ok(camino.includes('M112 50H288A12 12 0 0 1 300 62'));
  assert.ok(camino.endsWith('V62A12 12 0 0 1 112 50Z'));
});

test('caminoConHueco: en un hueco chiquito el redondeo no pasa de la mitad del lado', () => {
  const camino = caminoConHueco(pantalla, { x: 0, y: 0, ancho: 10, alto: 30 }, 12);
  assert.ok(camino.includes('A5 5 0 0 1'));
});
