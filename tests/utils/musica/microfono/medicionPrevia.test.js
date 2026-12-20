import { test } from 'node:test';
import assert from 'node:assert';
import { crearMedicionPrevia, MS_MEDICION_PREVIA, MS_MEDICION_PREVIA_MAXIMA } from '../../../../src/utils/musica/microfono/medicionPrevia.js';
import { crearMedidorRuido } from '../../../../src/utils/musica/deteccionSonido.js';
import { guardarRuido, ruidoMedido } from '../../../../src/utils/musica/microfono/ruidoAmbiente.js';

const SR = 48000;
const MS_BUFFER = 100;
const T = 5_000_000;

// Ruido bajo y repetible, en buffers como los del micrófono
function bufferDeRuido(semilla) {
  const b = new Float32Array((SR * MS_BUFFER) / 1000);
  let s = semilla + 1;
  for (let i = 0; i < b.length; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    b[i] = (s / 4294967296 - 0.5) * 0.01;
  }
  return b;
}

// Cuántos ms de audio hicieron falta hasta que `agregar` dio true
function hastaTerminar(medicion) {
  for (let i = 0; i < 100; i++) {
    if (medicion.agregarBuffer(bufferDeRuido(i), 1, SR, T + i * MS_BUFFER)) return i * MS_BUFFER;
  }
  return null;
}

test('medicionPrevia: mide un par de segundos y guarda el ruido', () => {
  assert.strictEqual(hastaTerminar(crearMedicionPrevia()), MS_MEDICION_PREVIA);
  assert.ok(ruidoMedido(T + MS_MEDICION_PREVIA));
});

test('medicionPrevia: si no logra medir, termina igual sin guardar nada', () => {
  guardarRuido(null); // Sin nada medido por el test anterior
  const sordo = { agregarBuffer: () => {}, ruidoRenovado: () => null };
  assert.strictEqual(hastaTerminar(crearMedicionPrevia(sordo)), MS_MEDICION_PREVIA_MAXIMA);
  assert.strictEqual(ruidoMedido(T), null);
});

test('medidor de ruido: lo precargado no cuenta como recién medido', () => {
  const medidor = crearMedidorRuido();
  for (let i = 0; i < 30; i++) medidor.agregarBuffer(bufferDeRuido(i), 1, SR, T + i * MS_BUFFER);
  const previo = medidor.ruidoRenovado();
  assert.ok(previo);

  const otro = crearMedidorRuido({ ruido: previo });
  assert.ok(otro.ruido());
  assert.strictEqual(otro.ruidoRenovado(), null);
  otro.agregarBuffer(bufferDeRuido(1), 1, SR, T);
  assert.strictEqual(otro.ruidoRenovado(), null);
  for (let i = 1; i < 30; i++) otro.agregarBuffer(bufferDeRuido(i), 1, SR, T + i * MS_BUFFER);
  assert.ok(otro.ruidoRenovado());
});
