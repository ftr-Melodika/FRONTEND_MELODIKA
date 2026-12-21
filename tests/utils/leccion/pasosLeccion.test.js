import { test } from 'node:test';
import assert from 'node:assert';
import { armarPasos, tipoDePractica, INSTRUCCION_POR_DEFECTO } from '../../../src/utils/leccion/pasosLeccion.js';

test('armarPasos: video, teoría y práctica solo si la lección los trae', () => {
  assert.deepStrictEqual(armarPasos({ videoId: 'abc', textoTeoria: 'x', trasteObjetivo: 3 }), ['video', 'teoria', 'practica']);
  assert.deepStrictEqual(armarPasos({ trasteObjetivo: 3 }), ['practica']);
});

test('armarPasos: sin práctica ni teoría queda el paso de teoría con el texto genérico', () => {
  assert.deepStrictEqual(armarPasos({}), ['teoria']);
  assert.deepStrictEqual(armarPasos({ videoId: 'abc' }), ['video', 'teoria']);
});

test('tipoDePractica: elige la instrucción según la práctica', () => {
  assert.strictEqual(tipoDePractica({ practica: { tipo: 'quiz' } }), 'quiz');
  assert.strictEqual(tipoDePractica({ practica: { tipo: 'afinacion' } }), 'afinacion');
  assert.strictEqual(tipoDePractica({ trasteObjetivo: 3 }), 'practica');
});

test('toda clave de tipoDePractica tiene instrucción por defecto', () => {
  for (const clave of ['practica', 'quiz', 'afinacion', 'ritmo', 'ritmoGuitarra', 'cancion', 'cancionTocar']) {
    assert.ok(INSTRUCCION_POR_DEFECTO[clave]);
  }
});
