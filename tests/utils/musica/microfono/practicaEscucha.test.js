import { test } from 'node:test';
import assert from 'node:assert';
import { practicaEscucha } from '../../../../src/utils/musica/microfono/practicaEscucha.js';

const nota = { tipo: 'nota', posiciones: [{ cuerda: 1, traste: 0 }] };
const ritmo = { tipo: 'ritmo', compas: 4, etapas: [{ bpm: 60, compases: 4 }] };
const quiz = { tipo: 'quiz', preguntas: [{ pregunta: '¿Cuál?', opciones: ['a', 'b'], correcta: 0 }] };

test('practicaEscucha: notas, canciones y ritmo puntuado usan el micrófono', () => {
  assert.strictEqual(practicaEscucha({ practica: nota }), true);
  assert.strictEqual(practicaEscucha({ practica: ritmo }), true);
  assert.strictEqual(practicaEscucha({ practica: { tipo: 'cancion', cancionId: 'sera', fase: 'tocar' } }), true);
  assert.strictEqual(practicaEscucha({ practica: { tipo: 'consignas', consignas: [quiz, nota] } }), true);
});

test('practicaEscucha: quiz, rasgueo sin puntaje y clases sin práctica no lo usan', () => {
  assert.strictEqual(practicaEscucha({ practica: quiz }), false);
  assert.strictEqual(practicaEscucha({ practica: { ...ritmo, con: 'guitarra', subdivision: 2 } }), false);
  assert.strictEqual(practicaEscucha({ practica: null }), false);
});
