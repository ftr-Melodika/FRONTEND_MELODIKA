import { test } from 'node:test';
import assert from 'node:assert';
import { ESTADOS_TERMINOS, claveTerminos, decidirTerminos } from '../../../src/utils/cuenta/terminos.js';

const { CARGANDO, PEDIR, ERROR, PASAR } = ESTADOS_TERMINOS;

test('lo que responde el servidor manda sobre lo guardado', () => {
  assert.strictEqual(decidirTerminos({ datos: { aceptados: true }, guardado: false }), PASAR);
  assert.strictEqual(decidirTerminos({ datos: { aceptados: false }, guardado: true }), PEDIR);
});

test('sin respuesta todavía: quien ya aceptó entra, el resto espera', () => {
  assert.strictEqual(decidirTerminos({ guardado: true, fallo: false }), PASAR);
  assert.strictEqual(decidirTerminos({ guardado: false, fallo: false }), CARGANDO);
  assert.strictEqual(decidirTerminos({ guardado: undefined, fallo: true }), CARGANDO);
});

test('si falla: error solo para quien no consta que haya aceptado', () => {
  assert.strictEqual(decidirTerminos({ guardado: false, fallo: true }), ERROR);
  assert.strictEqual(decidirTerminos({ guardado: true, fallo: true }), PASAR);
});

test('cada cuenta guarda lo suyo', () => {
  assert.notStrictEqual(claveTerminos('a'), claveTerminos('b'));
});
