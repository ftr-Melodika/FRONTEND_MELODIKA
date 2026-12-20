// Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import {
  consejoDeFallo, CONSEJO_GENERAL, CONSEJO_CORRIDA, CONSEJO_OTRO_TRASTE, CONSEJO_OTRO_TRASTE_Y_CUERDA, CONSEJO_OTRA_CUERDA,
} from '../../../src/utils/musica/consejos.js';
import { midiDePosicion, midiAFrecuencia, nombreDeMidi } from '../../../src/utils/musica/deteccionSonido.js';

const nota = (cuerda, traste) => ({ tipo: 'nota', nombre: nombreDeMidi(midiDePosicion(cuerda, traste)), posiciones: [{ cuerda, traste }], midis: [midiDePosicion(cuerda, traste)] });
// Lo que informa compararNota cuando suena otra nota
const suena = (midi, extra = {}) => ({ hayNota: true, correcta: false, notaDetectada: nombreDeMidi(midi), frecuencia: midiAFrecuencia(midi), ...extra });

const lam = { tipo: 'acorde', nombre: 'Lam', posiciones: [{ cuerda: 5, traste: 0 }, { cuerda: 4, traste: 2 }, { cuerda: 3, traste: 2 }, { cuerda: 2, traste: 1 }, { cuerda: 1, traste: 0 }] };
const re = { tipo: 'acorde', nombre: 'Re', posiciones: [{ cuerda: 4, traste: 0 }, { cuerda: 3, traste: 2 }, { cuerda: 2, traste: 3 }, { cuerda: 1, traste: 2 }] };
const sol = { tipo: 'acorde', nombre: 'Sol', posiciones: [{ cuerda: 6, traste: 3 }, { cuerda: 5, traste: 2 }, { cuerda: 4, traste: 0 }, { cuerda: 3, traste: 0 }, { cuerda: 2, traste: 0 }, { cuerda: 1, traste: 3 }] };

test('consejoDeFallo: otro traste de la misma cuerda, sin decir el número', () => {
  assert.strictEqual(consejoDeFallo(nota(1, 2), suena(midiDePosicion(1, 3))), CONSEJO_OTRO_TRASTE);
  assert.strictEqual(consejoDeFallo(nota(6, 5), suena(midiDePosicion(6, 3))), CONSEJO_OTRO_TRASTE);
  // Al aire en vez de pisada, y pisada en vez de al aire
  assert.strictEqual(consejoDeFallo(nota(2, 1), suena(midiDePosicion(2, 0))), CONSEJO_OTRO_TRASTE);
  assert.strictEqual(consejoDeFallo(nota(1, 0), suena(midiDePosicion(1, 2))), CONSEJO_OTRO_TRASTE);
});

test('consejoDeFallo: sin frecuencia, usa el nombre de la nota en la misma cuerda', () => {
  assert.strictEqual(consejoDeFallo(nota(1, 2), { hayNota: true, correcta: false, notaDetectada: 'Sol' }), CONSEJO_OTRO_TRASTE);
});

test('consejoDeFallo: otra cuerda en el mismo traste', () => {
  // Pedido: cuerda 3 traste 2 (La). Suena la cuerda 4 traste 2 (Mi)
  assert.strictEqual(consejoDeFallo(nota(3, 2), suena(midiDePosicion(4, 2))), CONSEJO_OTRA_CUERDA);
});

test('consejoDeFallo: otra cuerda y otro traste', () => {
  // Pedido: cuerda 1 traste 1 (Fa4). Suena la cuerda 3 traste 4 (Si3): lejos en la cuerda 1, cerca en otra
  assert.strictEqual(consejoDeFallo(nota(1, 1), suena(midiDePosicion(3, 4))), CONSEJO_OTRO_TRASTE_Y_CUERDA);
  // La nota pedida en otra octava sale de otra cuerda
  assert.strictEqual(consejoDeFallo(nota(1, 0), suena(midiDePosicion(6, 0), { registro: 'grave' })), CONSEJO_OTRA_CUERDA);
  assert.strictEqual(consejoDeFallo(nota(1, 3), suena(midiDePosicion(5, 0), { registro: 'grave' })), CONSEJO_OTRO_TRASTE_Y_CUERDA);
});

test('consejoDeFallo: los consejos de notas nunca dicen números de traste', () => {
  for (let t = 0; t <= 12; t++) {
    const consejo = consejoDeFallo(nota(2, 5), suena(midiDePosicion(2, 0) + t));
    assert.ok(!/\d/.test(consejo), consejo);
  }
});

test('consejoDeFallo: nota corrida', () => {
  assert.strictEqual(consejoDeFallo(nota(1, 2), suena(midiDePosicion(1, 2), { afinacion: 'alta' })), CONSEJO_CORRIDA);
});

test('consejoDeFallo: acorde con una cuerda apagada', () => {
  assert.strictEqual(
    consejoDeFallo(lam, { hayNota: true, correcta: false, faltantes: ['Do'], sobrantes: [], desafinadas: [] }),
    'Revisá la cuerda 2: puede que un dedo la esté apagando. Apretá con la punta y arqueá los dedos.',
  );
  // Do está en la 2da; Mi en la 4ta y la 1ra
  assert.strictEqual(
    consejoDeFallo(lam, { hayNota: true, correcta: false, faltantes: ['Do', 'Mi'], sobrantes: [], desafinadas: [] }),
    'Revisá las cuerdas 4, 2 y 1: puede que algún dedo las esté apagando. Apretá con la punta y arqueá los dedos.',
  );
});

test('consejoDeFallo: acorde con notas de más por las cuerdas graves', () => {
  assert.strictEqual(
    consejoDeFallo(lam, { hayNota: true, correcta: false, faltantes: [], sobrantes: ['Mi'], desafinadas: [] }),
    'No rasguees la cuerda 6: empezá desde la 5.',
  );
  assert.strictEqual(
    consejoDeFallo(re, { hayNota: true, correcta: false, faltantes: [], sobrantes: ['La'], desafinadas: [] }),
    'No rasguees las cuerdas 6 y 5: empezá desde la 4.',
  );
  assert.strictEqual(
    consejoDeFallo(sol, { hayNota: true, correcta: false, faltantes: [], sobrantes: ['Fa'], desafinadas: [] }),
    'Parece que suena una nota de más: revisá que cada dedo esté en su traste.',
  );
});

test('consejoDeFallo: acorde con una cuerda desafinada', () => {
  assert.strictEqual(
    consejoDeFallo(lam, { hayNota: true, correcta: false, faltantes: [], sobrantes: [], desafinadas: ['Do'] }),
    'Revisá la cuerda 2: parece que suena corrida. Apretá con la punta del dedo, justo detrás del alambre del traste.',
  );
});

test('consejoDeFallo: sin datos útiles da el consejo general', () => {
  assert.strictEqual(consejoDeFallo(lam, null), CONSEJO_GENERAL);
  assert.strictEqual(consejoDeFallo(lam, { hayNota: true, correcta: false, faltantes: [], sobrantes: [], desafinadas: [] }), CONSEJO_GENERAL);
  assert.strictEqual(consejoDeFallo(nota(1, 0), { hayNota: true, correcta: false, notaDetectada: null }), CONSEJO_GENERAL);
  assert.strictEqual(consejoDeFallo(null, {}), null);
});
