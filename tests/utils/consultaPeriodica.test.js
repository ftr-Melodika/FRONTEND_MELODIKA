import { test } from 'node:test';
import assert from 'node:assert';
import { consultarEncadenado } from '../../src/utils/consultaPeriodica.js';

// Un reloj de mentira: guarda lo programado y se dispara a mano
function relojFalso() {
  const pendientes = [];
  return {
    pendientes,
    opciones: {
      programar: (fn) => { pendientes.push(fn); return fn; },
      desprogramar: (fn) => { const i = pendientes.indexOf(fn); if (i >= 0) pendientes.splice(i, 1); },
    },
    disparar: () => pendientes.shift()?.(),
  };
}

const unMomento = () => new Promise((resolve) => setImmediate(resolve));

test('no programa la siguiente hasta que termina la anterior', async () => {
  const reloj = relojFalso();
  let terminar;
  let veces = 0;
  const frenar = consultarEncadenado(() => { veces += 1; return new Promise((r) => { terminar = r; }); }, 5000, reloj.opciones);
  assert.strictEqual(veces, 0);
  reloj.disparar();
  assert.strictEqual(veces, 1);
  assert.strictEqual(reloj.pendientes.length, 0);
  terminar();
  await unMomento();
  assert.strictEqual(reloj.pendientes.length, 1);
  frenar();
  assert.strictEqual(reloj.pendientes.length, 0);
});

test('frenar con una consulta en vuelo: la respuesta no está vigente y no se repite', async () => {
  const reloj = relojFalso();
  let terminar;
  let vigenteAlResponder = null;
  const frenar = consultarEncadenado(async (vigente) => {
    await new Promise((r) => { terminar = r; });
    vigenteAlResponder = vigente();
  }, 5000, { ...reloj.opciones, yaMismo: true });
  frenar();
  terminar();
  await unMomento();
  assert.strictEqual(vigenteAlResponder, false);
  assert.strictEqual(reloj.pendientes.length, 0);
});

test('si la consulta falla, se sigue repitiendo', async () => {
  const reloj = relojFalso();
  const frenar = consultarEncadenado(async () => { throw new Error('sin internet'); }, 5000, { ...reloj.opciones, yaMismo: true });
  await unMomento();
  assert.strictEqual(reloj.pendientes.length, 1);
  frenar();
});
