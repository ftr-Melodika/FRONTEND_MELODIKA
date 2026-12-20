import { test } from 'node:test';
import assert from 'node:assert';
import { PASOS, TIPOS_PASO, ESCENAS, esEscenaDeClase } from '../../../src/utils/tutorial/pasos.js';

test('pasos: cada uno tiene un id igual a su clave, un tipo y una escena conocidos', () => {
  for (const [clave, paso] of Object.entries(PASOS)) {
    assert.strictEqual(paso.id, clave);
    assert.ok(Object.values(TIPOS_PASO).includes(paso.tipo), `tipo de ${clave}`);
    assert.ok(Object.values(ESCENAS).includes(paso.escena), `escena de ${clave}`);
  }
});

test('pasos: los cartelitos dicen qué iluminan y tienen título y texto', () => {
  const cartelitos = Object.values(PASOS).filter((p) => p.tipo === TIPOS_PASO.CARTELITO);
  assert.ok(cartelitos.length > 0);
  for (const paso of cartelitos) {
    assert.ok(paso.objetivo, `objetivo de ${paso.id}`);
    assert.ok(paso.titulo && paso.texto, `textos de ${paso.id}`);
    assert.strictEqual(typeof paso.esperaToque, 'boolean');
  }
});

test('pasos: tocar el curso es lo que lleva a ver sus clases', () => {
  assert.strictEqual(PASOS.curso.esperaToque, true);
  assert.strictEqual(PASOS.curso.objetivo, 'cursoActual');
});

test('pasos: tocar el botón del menú lo abre y sigue con los cartelitos de adentro del menú', () => {
  assert.strictEqual(PASOS.menu.esperaToque, true);
  assert.strictEqual(PASOS.menu.objetivo, 'botonMenu');
  const delMenu = Object.values(PASOS).filter((p) => p.escena === ESCENAS.MENU);
  assert.ok(delMenu.length > 0);
  for (const paso of delMenu) assert.strictEqual(paso.esperaToque, false, paso.id); // Se sigue con "Siguiente"
});

test('esEscenaDeClase: la teoría, la práctica y la muestra son de una clase; Inicio y el menú no', () => {
  assert.strictEqual(esEscenaDeClase(ESCENAS.LECCION), true);
  assert.strictEqual(esEscenaDeClase(ESCENAS.PRACTICA), true);
  assert.strictEqual(esEscenaDeClase(ESCENAS.MUESTRA), true);
  assert.strictEqual(esEscenaDeClase(ESCENAS.INICIO), false);
  assert.strictEqual(esEscenaDeClase(ESCENAS.MENU), false);
  assert.strictEqual(esEscenaDeClase(undefined), false);
});
