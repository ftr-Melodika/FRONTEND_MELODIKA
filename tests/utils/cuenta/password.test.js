import test from 'node:test';
import assert from 'node:assert';
import { passwordValida } from '../../../src/utils/cuenta/password.js';

test('passwordValida acepta una contraseña con largo, mayúscula y especial', () => {
  assert.strictEqual(passwordValida('Hola12!'), true);
});

test('passwordValida rechaza lo que el backend rechaza', () => {
  assert.strictEqual(passwordValida('Ho!1'), false, 'muy corta');
  assert.strictEqual(passwordValida('hola12!'), false, 'sin mayúscula');
  assert.strictEqual(passwordValida('Hola123'), false, 'sin especial');
  // Como en el backend, Ñ y las vocales con tilde no cuentan como mayúscula
  assert.strictEqual(passwordValida('ñandu!Ñ'), false);
  assert.strictEqual(passwordValida('Álamo12'.toLowerCase() + 'É'), false);
});

test('passwordValida: ñ y tildes cuentan como caracter especial, como en el backend', () => {
  assert.strictEqual(passwordValida('Pañuelo'), true);
  assert.strictEqual(passwordValida('Canción1'), true);
});

test('passwordValida no rompe con valores vacíos', () => {
  assert.strictEqual(passwordValida(undefined), false);
  assert.strictEqual(passwordValida(null), false);
  assert.strictEqual(passwordValida(''), false);
});
