import test from 'node:test';
import assert from 'node:assert/strict';
import { esEmailValido } from '../../../src/utils/cuenta/email.js';

test('esEmailValido acepta emails comunes, con espacios en los bordes', () => {
  assert.equal(esEmailValido('ana@gmail.com'), true);
  assert.equal(esEmailValido('  ana.perez+guitarra@mail.com.ar '), true);
});

test('esEmailValido rechaza los que no tienen arroba, dominio o punto', () => {
  assert.equal(esEmailValido('anagmail.com'), false);
  assert.equal(esEmailValido('ana@'), false);
  assert.equal(esEmailValido('ana@gmail'), false);
  assert.equal(esEmailValido('ana @gmail.com'), false);
});

test('esEmailValido acepta null y undefined sin romperse', () => {
  assert.equal(esEmailValido(null), false);
  assert.equal(esEmailValido(undefined), false);
});
