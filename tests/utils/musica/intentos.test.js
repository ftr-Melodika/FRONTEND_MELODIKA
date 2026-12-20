// Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import { crearContadorIntentos } from '../../../src/utils/musica/intentos.js';

const MS_LECTURA = 150;
const sonido = [{ frecuencia: 196, midi: 55, potencia: 1, fuerza: 1 }];
const mal = { hayNota: true, correcta: false, notaDetectada: 'Sol', fundamentales: sonido };
const inestable = { hayNota: false, correcta: false, notaDetectada: 'Sol', fundamentales: sonido };
const bien = { hayNota: true, correcta: true, notaDetectada: 'La', fundamentales: sonido };
const silencio = { hayNota: false, correcta: false, notaDetectada: null, fundamentales: [] };

// Pasa varias lecturas seguidas, una cada MS_LECTURA, y devuelve cuántos intentos se contaron
function tocar(contador, lecturas, desde = 0) {
  let fallos = 0;
  lecturas.forEach((lectura, i) => {
    if (contador.agregar(lectura, desde + i * MS_LECTURA).fallo) fallos += 1;
  });
  return fallos;
}
const repetir = (lectura, veces) => Array(veces).fill(lectura);

test('crearContadorIntentos: un sonido mal sostenido cuenta una sola vez', () => {
  const contador = crearContadorIntentos();
  assert.strictEqual(tocar(contador, repetir(mal, 10)), 1);
});

test('crearContadorIntentos: devuelve la lectura del intento fallido', () => {
  const contador = crearContadorIntentos();
  const resultados = repetir(mal, 5).map((l, i) => contador.agregar(l, i * MS_LECTURA));
  const fallo = resultados.find((r) => r.fallo);
  assert.strictEqual(fallo.lectura, mal);
  assert.deepStrictEqual(resultados[0], { fallo: false });
});

test('crearContadorIntentos: un golpe suelto o una lectura corrida aislada no cuentan', () => {
  const contador = crearContadorIntentos();
  assert.strictEqual(tocar(contador, [mal, mal, silencio, silencio, silencio, inestable, silencio, silencio, silencio]), 0);
  assert.strictEqual(tocar(contador, [mal, inestable, mal, inestable, mal]), 0);
});

test('crearContadorIntentos: después de un silencio, volver a tocar mal es otro intento', () => {
  const contador = crearContadorIntentos();
  const intento = [...repetir(mal, 5), ...repetir(silencio, 3)];
  assert.strictEqual(tocar(contador, [...intento, ...intento, ...intento]), 3);
});

test('crearContadorIntentos: un hueco más corto que el silencio no abre un intento nuevo', () => {
  const contador = crearContadorIntentos();
  assert.strictEqual(tocar(contador, [...repetir(mal, 5), silencio, ...repetir(mal, 5)]), 1);
});

test('crearContadorIntentos: una lectura correcta termina el intento', () => {
  const contador = crearContadorIntentos();
  assert.strictEqual(tocar(contador, [...repetir(mal, 5), bien, ...repetir(mal, 5)]), 2);
});

test('crearContadorIntentos: reiniciar empieza de cero', () => {
  const contador = crearContadorIntentos();
  assert.strictEqual(tocar(contador, repetir(mal, 5)), 1);
  contador.reiniciar();
  assert.strictEqual(tocar(contador, repetir(mal, 5), 1000), 1);
});

test('crearContadorIntentos: respeta msMinimo y msSilencio propios', () => {
  const contador = crearContadorIntentos({ msMinimo: 1000, msSilencio: 600 });
  assert.strictEqual(tocar(contador, repetir(mal, 6)), 0); // 750 ms: no alcanza
  assert.strictEqual(tocar(contador, repetir(mal, 3), 900), 1);
  // Tres lecturas en silencio son 300 ms: no termina el intento
  assert.strictEqual(tocar(contador, [...repetir(silencio, 3), ...repetir(mal, 10)], 1500), 0);
});

test('crearContadorIntentos: sin resultado no hace nada', () => {
  const contador = crearContadorIntentos();
  assert.deepStrictEqual(contador.agregar(null, 0), { fallo: false });
});

// Una nota pulsada: el volumen arranca alto y se va apagando
const golpe = (lectura, lecturas = 6) => Array.from({ length: lecturas }, (_, i) => ({ ...lectura, nivel: 0.2 * 0.7 ** i }));

test('crearContadorIntentos: volver a pulsar mal sin callar la guitarra cuenta como otro intento', () => {
  const contador = crearContadorIntentos();
  assert.strictEqual(tocar(contador, [...golpe(mal), ...golpe(mal), ...golpe(mal)]), 3);
});

test('crearContadorIntentos: dejar que la misma nota se apague no suma intentos', () => {
  const contador = crearContadorIntentos();
  assert.strictEqual(tocar(contador, golpe(mal, 20)), 1);
});

test('crearContadorIntentos: mover el dedo a otra nota que sigue mal es otro intento', () => {
  const contador = crearContadorIntentos();
  const otraMal = { ...mal, notaDetectada: 'Sol#' };
  assert.strictEqual(tocar(contador, [...repetir(mal, 5), ...repetir(otraMal, 5)]), 2);
});
