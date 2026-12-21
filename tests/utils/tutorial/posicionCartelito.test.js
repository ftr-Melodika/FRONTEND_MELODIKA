import { test } from 'node:test';
import assert from 'node:assert';
import { posicionCartelito, posicionEnEsquina, agrandarHueco, MARGEN_BORDE, SEPARACION } from '../../../src/utils/tutorial/posicionCartelito.js';

const pantalla = { ancho: 900, alto: 400 };
const cartelito = { ancho: 290, alto: 130 };

const dentroDeLaPantalla = ({ left, top }) =>
  left >= MARGEN_BORDE && top >= MARGEN_BORDE
  && left + cartelito.ancho <= pantalla.ancho - MARGEN_BORDE + 0.001
  && top + cartelito.alto <= pantalla.alto - MARGEN_BORDE + 0.001;

test('posicionCartelito: sin hueco va centrado y sin flecha', () => {
  assert.deepStrictEqual(posicionCartelito({ hueco: null, pantalla, cartelito }), { left: 305, top: 135, lado: null, flecha: null });
});

test('posicionCartelito: algo del encabezado (arriba) lleva el cartelito abajo, apuntando al objetivo', () => {
  const hueco = { x: 700, y: 10, ancho: 80, alto: 36 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.strictEqual(pos.lado, 'abajo');
  assert.strictEqual(pos.top, hueco.y + hueco.alto + SEPARACION);
  assert.ok(dentroDeLaPantalla(pos));
  // La flecha apunta al centro del objetivo
  assert.strictEqual(pos.left + pos.flecha, hueco.x + hueco.ancho / 2);
});

test('posicionCartelito: pegado al borde, el cartelito no se sale y la flecha no llega a la esquina', () => {
  const hueco = { x: 870, y: 10, ancho: 30, alto: 30 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.ok(dentroDeLaPantalla(pos));
  assert.ok(pos.flecha <= cartelito.ancho - 18);
});

test('posicionCartelito: algo alto en el medio (una tarjeta de curso) lleva el cartelito al costado', () => {
  const hueco = { x: 330, y: 90, ancho: 240, alto: 240 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.strictEqual(pos.lado, 'derecha');
  assert.strictEqual(pos.left, hueco.x + hueco.ancho + SEPARACION);
  assert.ok(dentroDeLaPantalla(pos));
});

test('posicionCartelito: si a la derecha no entra, va a la izquierda', () => {
  const hueco = { x: 600, y: 60, ancho: 280, alto: 300 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.strictEqual(pos.lado, 'izquierda');
  assert.strictEqual(pos.left + cartelito.ancho + SEPARACION, hueco.x);
});

test('posicionCartelito: si no entra en ningún lado, va centrado', () => {
  const hueco = { x: 0, y: 0, ancho: 900, alto: 400 };
  assert.strictEqual(posicionCartelito({ hueco, pantalla, cartelito }).lado, null);
});

test('agrandarHueco: suma el relleno sin salirse de la pantalla', () => {
  assert.deepStrictEqual(agrandarHueco({ x: 100, y: 50, ancho: 40, alto: 20 }, pantalla, 6), { x: 94, y: 44, ancho: 52, alto: 32 });
  assert.deepStrictEqual(agrandarHueco({ x: 2, y: 0, ancho: 40, alto: 20 }, pantalla, 6), { x: 0, y: 0, ancho: 48, alto: 26 });
  assert.deepStrictEqual(agrandarHueco({ x: 880, y: 390, ancho: 20, alto: 10 }, pantalla, 6), { x: 874, y: 384, ancho: 26, alto: 16 });
});

test('posicionEnEsquina: abajo a la derecha, dentro de la pantalla y sin flecha', () => {
  const posicion = posicionEnEsquina({ pantalla, cartelito });
  assert.deepStrictEqual(posicion, { left: 600, top: 260, lado: null, flecha: null });
  assert.ok(dentroDeLaPantalla(posicion));
});

test('posicionEnEsquina: en una pantalla más chica que el cartelito no se sale por arriba ni por la izquierda', () => {
  const posicion = posicionEnEsquina({ pantalla: { ancho: 200, alto: 100 }, cartelito });
  assert.strictEqual(posicion.left, MARGEN_BORDE);
  assert.strictEqual(posicion.top, MARGEN_BORDE);
});
