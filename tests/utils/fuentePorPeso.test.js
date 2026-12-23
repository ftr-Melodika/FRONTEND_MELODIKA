import { test } from 'node:test';
import assert from 'node:assert';
import {
  fuentePorPeso,
  fuenteTituloPorPeso,
  esFamiliaTitulo,
  MONTSERRAT_SEMIBOLD,
  MONTSERRAT_BOLD,
  LATO_REGULAR,
  LATO_BOLD,
  LATO_BLACK,
} from '../../src/utils/fuentePorPeso.js';

test('fuentePorPeso: sin grosor, normal o que no se entiende usa la regular', () => {
  for (const peso of [undefined, null, 'normal', 'gordita']) {
    assert.strictEqual(fuentePorPeso(peso), LATO_REGULAR, `peso ${peso}`);
  }
});

test('fuentePorPeso: de 100 a 500 usa la regular (Lato no tiene medium)', () => {
  for (const peso of ['100', '300', '400', '500', 400, 500]) {
    assert.strictEqual(fuentePorPeso(peso), LATO_REGULAR, `peso ${peso}`);
  }
});

test('fuentePorPeso: 600, 700 y bold usan la negrita (Lato no tiene semibold)', () => {
  for (const peso of ['600', 600, '700', 700, 'bold']) {
    assert.strictEqual(fuentePorPeso(peso), LATO_BOLD, `peso ${peso}`);
  }
});

test('fuentePorPeso: 800 y 900 usan la más gruesa', () => {
  for (const peso of ['800', '900', 900]) {
    assert.strictEqual(fuentePorPeso(peso), LATO_BLACK, `peso ${peso}`);
  }
});

test('fuenteTituloPorPeso: sin grosor o de 700 para arriba usa la negrita', () => {
  for (const peso of [undefined, null, 'bold', '700', 700, '800', '900']) {
    assert.strictEqual(fuenteTituloPorPeso(peso), MONTSERRAT_BOLD, `peso ${peso}`);
  }
});

test('fuenteTituloPorPeso: con un grosor menor usa la semibold', () => {
  for (const peso of ['normal', '400', '600', 600]) {
    assert.strictEqual(fuenteTituloPorPeso(peso), MONTSERRAT_SEMIBOLD, `peso ${peso}`);
  }
});

test('esFamiliaTitulo: reconoce las de Montserrat y nada más', () => {
  assert.ok(esFamiliaTitulo(MONTSERRAT_SEMIBOLD));
  assert.ok(esFamiliaTitulo(MONTSERRAT_BOLD));
  for (const familia of [LATO_REGULAR, LATO_BOLD, 'monospace', undefined]) {
    assert.strictEqual(esFamiliaTitulo(familia), false);
  }
});
