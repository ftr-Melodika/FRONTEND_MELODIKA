import { test } from 'node:test';
import assert from 'node:assert';
import { crearRelojDeMuestras } from '../../../../src/utils/musica/microfono/relojMuestras.js';

const SR = 48000;
const MUESTRAS = 4800; // 100 ms

test('relojMuestras: el tiempo sale de las muestras, no de cuándo llega cada buffer', () => {
  const reloj = crearRelojDeMuestras();
  assert.deepStrictEqual(reloj.agregar(MUESTRAS, SR, 10_100), { inicio: 0, fin: 100, ahora: 10_100 });
  // Llega con 60 ms de demora: el tiempo sigue siendo el de las muestras
  assert.deepStrictEqual(reloj.agregar(MUESTRAS, SR, 10_260), { inicio: 100, fin: 200, ahora: 10_200 });
});

test('relojMuestras: se queda con el buffer que menos esperó', () => {
  const reloj = crearRelojDeMuestras();
  reloj.agregar(MUESTRAS, SR, 10_150);
  assert.strictEqual(reloj.agregar(MUESTRAS, SR, 10_200).ahora, 10_200);
  assert.strictEqual(reloj.aHoraReal(0), 10_000);
});

test('relojMuestras: después de un corte, reiniciar evita que quede atrasado', () => {
  const reloj = crearRelojDeMuestras();
  reloj.agregar(MUESTRAS, SR, 10_100);
  // 30 s sin micrófono: sin reiniciar, el reloj queda 30 s atrás
  assert.strictEqual(reloj.agregar(MUESTRAS, SR, 40_200).ahora, 10_200);
  reloj.reiniciar();
  assert.deepStrictEqual(reloj.agregar(MUESTRAS, SR, 40_300), { inicio: 0, fin: 100, ahora: 40_300 });
});
