import { test } from 'node:test';
import assert from 'node:assert';
import { desplazamientoParaVer, MARGEN_LISTA } from '../../../src/utils/tutorial/desplazarLista.js';

const altoLista = 300;

test('desplazamientoParaVer: si la opción ya se ve entera, la lista no se mueve', () => {
  assert.strictEqual(desplazamientoParaVer({ opcion: { y: 100, alto: 50 }, altoLista, actual: 0 }), null);
});

test('desplazamientoParaVer: si la opción queda abajo, baja lo justo para que entre con su margen', () => {
  const nuevo = desplazamientoParaVer({ opcion: { y: 400, alto: 50 }, altoLista, actual: 0 });
  assert.strictEqual(nuevo, 400 + 50 + MARGEN_LISTA - altoLista);
});

test('desplazamientoParaVer: si la opción quedó arriba, sube hasta ella', () => {
  assert.strictEqual(desplazamientoParaVer({ opcion: { y: 100, alto: 50 }, altoLista, actual: 200 }), 100 - MARGEN_LISTA);
});

test('desplazamientoParaVer: nunca pide un desplazamiento negativo', () => {
  assert.strictEqual(desplazamientoParaVer({ opcion: { y: 5, alto: 50 }, altoLista, actual: 100 }), 0);
});

test('desplazamientoParaVer: no baja más allá del final del contenido', () => {
  assert.strictEqual(desplazamientoParaVer({ opcion: { y: 400, alto: 50 }, altoLista, actual: 0, altoContenido: 455 }), 455 - altoLista);
});
