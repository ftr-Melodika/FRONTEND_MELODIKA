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
    if (!paso.sinOscuro) assert.ok(paso.objetivo, `objetivo de ${paso.id}`); // Sin oscuro no se ilumina nada
    assert.ok(paso.titulo && paso.texto, `textos de ${paso.id}`);
    assert.strictEqual(typeof paso.esperaToque, 'boolean');
    assert.strictEqual(typeof paso.sinOscuro, 'boolean');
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

test('pasos: en la clase de muestra primero se mira la clase sin oscuro y después se explica la pausa', () => {
  assert.strictEqual(PASOS.muestraVer.sinOscuro, true);
  assert.strictEqual(PASOS.muestraVer.esperaToque, false); // Mientras se mira, tocar la pantalla no pausa
  assert.strictEqual(PASOS.muestraPausa.sinOscuro, true);
  assert.strictEqual(PASOS.muestraPausa.esperaToque, true); // Se puede pausar tocando, o con "Siguiente"
});
