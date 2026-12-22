import { test } from 'node:test';
import assert from 'node:assert';
import {
  fuentePorPeso,
  esFamiliaMontserrat,
  FAMILIAS_MONTSERRAT,
  MONTSERRAT_REGULAR,
  MONTSERRAT_MEDIUM,
  MONTSERRAT_SEMIBOLD,
  MONTSERRAT_BOLD,
  MONTSERRAT_EXTRABOLD,
} from '../../src/utils/fuentePorPeso.js';

test('fuentePorPeso: sin grosor o normal usa la regular', () => {
  assert.strictEqual(fuentePorPeso(undefined), MONTSERRAT_REGULAR);
  assert.strictEqual(fuentePorPeso(null), MONTSERRAT_REGULAR);
  assert.strictEqual(fuentePorPeso('normal'), MONTSERRAT_REGULAR);
});

test('fuentePorPeso: de 100 a 400 usa la regular (no se cargan las más finas)', () => {
  for (const peso of ['100', '200', '300', '400', 100, 400]) {
    assert.strictEqual(fuentePorPeso(peso), MONTSERRAT_REGULAR, `peso ${peso}`);
  }
});

test('fuentePorPeso: 500 es medium y 600 es semibold, en texto o en número', () => {
  assert.strictEqual(fuentePorPeso('500'), MONTSERRAT_MEDIUM);
  assert.strictEqual(fuentePorPeso(500), MONTSERRAT_MEDIUM);
  assert.strictEqual(fuentePorPeso('600'), MONTSERRAT_SEMIBOLD);
  assert.strictEqual(fuentePorPeso(600), MONTSERRAT_SEMIBOLD);
});

test('fuentePorPeso: 700 y bold usan la negrita', () => {
  assert.strictEqual(fuentePorPeso('700'), MONTSERRAT_BOLD);
  assert.strictEqual(fuentePorPeso(700), MONTSERRAT_BOLD);
  assert.strictEqual(fuentePorPeso('bold'), MONTSERRAT_BOLD);
});

test('fuentePorPeso: 800 y 900 usan la extra negrita (no se carga la Black)', () => {
  assert.strictEqual(fuentePorPeso('800'), MONTSERRAT_EXTRABOLD);
  assert.strictEqual(fuentePorPeso('900'), MONTSERRAT_EXTRABOLD);
  assert.strictEqual(fuentePorPeso(900), MONTSERRAT_EXTRABOLD);
});

test('fuentePorPeso: un grosor que no se entiende se toma como normal', () => {
  assert.strictEqual(fuentePorPeso('gordita'), MONTSERRAT_REGULAR);
});

test('esFamiliaMontserrat: reconoce las 5 familias y nada más', () => {
  assert.strictEqual(FAMILIAS_MONTSERRAT.length, 5);
  for (const familia of FAMILIAS_MONTSERRAT) assert.ok(esFamiliaMontserrat(familia));
  assert.strictEqual(esFamiliaMontserrat('monospace'), false);
  assert.strictEqual(esFamiliaMontserrat(undefined), false);
});
