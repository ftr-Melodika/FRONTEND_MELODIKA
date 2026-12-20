import { test } from 'node:test';
import assert from 'node:assert';
import { crearTurnos } from '../../../../src/utils/musica/microfono/turnosMicrofono.js';

// Un micrófono de mentira: cada apertura queda esperando hasta que se la resuelve a mano
function microfono() {
  const pendientes = [];
  const eventos = [];
  let encendido = false;
  return {
    eventos,
    pendientes,
    encendido: () => encendido,
    abrir: () => new Promise((resolve, reject) => {
      pendientes.push({
        ok: () => { encendido = true; eventos.push('abre'); resolve(); },
        falla: () => reject(new Error('ocupado')),
      });
    }),
    cerrar: () => { encendido = false; eventos.push('cierra'); },
  };
}
const respirar = () => new Promise((resolve) => setImmediate(resolve));

test('turnosMicrofono: abre y al soltar cierra', async () => {
  const mic = microfono();
  const turno = crearTurnos(mic.abrir, mic.cerrar)();
  await respirar();
  mic.pendientes[0].ok();
  assert.strictEqual(await turno.listo, true);
  turno.soltar();
  assert.strictEqual(mic.encendido(), false);
  turno.soltar();
  assert.deepStrictEqual(mic.eventos, ['abre', 'cierra']);
});

test('turnosMicrofono: pausar y reanudar muy rápido deja el micrófono encendido', async () => {
  const mic = microfono();
  const pedir = crearTurnos(mic.abrir, mic.cerrar);
  const primero = pedir();
  await respirar();
  primero.soltar(); // Se pausa antes de que termine de abrir
  const segundo = pedir(); // Y se reanuda enseguida
  await respirar();
  assert.strictEqual(mic.pendientes.length, 1); // El segundo espera
  mic.pendientes[0].ok();
  assert.strictEqual(await primero.listo, false);
  await respirar();
  mic.pendientes[1].ok();
  assert.strictEqual(await segundo.listo, true);
  assert.strictEqual(mic.encendido(), true);
  assert.deepStrictEqual(mic.eventos, ['abre', 'cierra', 'abre']);
});

test('turnosMicrofono: un turno soltado antes de empezar no abre nada', async () => {
  const mic = microfono();
  const turno = crearTurnos(mic.abrir, mic.cerrar)();
  turno.soltar();
  assert.strictEqual(await turno.listo, false);
  assert.strictEqual(mic.pendientes.length, 0);
});

test('turnosMicrofono: una apertura que falla no traba la siguiente', async () => {
  const mic = microfono();
  const pedir = crearTurnos(mic.abrir, mic.cerrar);
  const primero = pedir();
  await respirar();
  mic.pendientes[0].falla();
  await assert.rejects(primero.listo);
  const segundo = pedir();
  await respirar();
  mic.pendientes[1].ok();
  assert.strictEqual(await segundo.listo, true);
});

test('turnosMicrofono: la próxima apertura espera a que termine el cierre', async () => {
  const mic = microfono();
  let terminarCierre;
  const pedir = crearTurnos(mic.abrir, () => {
    mic.cerrar();
    return new Promise((resolve) => { terminarCierre = resolve; });
  });
  const primero = pedir();
  await respirar();
  mic.pendientes[0].ok();
  await primero.listo;
  primero.soltar();
  assert.strictEqual(mic.encendido(), false); // Se apaga en el acto
  pedir();
  await respirar();
  assert.strictEqual(mic.pendientes.length, 1);
  terminarCierre();
  await respirar();
  assert.strictEqual(mic.pendientes.length, 2);
});
