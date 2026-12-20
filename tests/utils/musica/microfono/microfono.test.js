// Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import { mensajesDeEjercicio, microfonoCaido } from '../../../../src/utils/musica/microfono/microfono.js';

test('microfonoCaido: solo sin permiso, sin soporte o con falla', () => {
  for (const estado of ['sin-permiso', 'no-disponible', 'error']) assert.strictEqual(microfonoCaido(estado), true, estado);
  for (const estado of ['pausado', 'iniciando', 'midiendo', 'escuchando', undefined]) assert.strictEqual(microfonoCaido(estado), false, String(estado));
});

test('mensajesDeEjercicio: si todavía se puede preguntar, no manda a los ajustes', () => {
  assert.strictEqual(mensajesDeEjercicio('tus notas', { puedePreguntar: true })['sin-permiso'], 'Necesitamos el micrófono para escuchar tus notas.');
});

test('mensajesDeEjercicio: un mensaje por cada estado caído, con lo que escucha el ejercicio', () => {
  assert.deepStrictEqual(mensajesDeEjercicio('tus golpes'), {
    'sin-permiso': 'Necesitamos el micrófono para escuchar tus golpes. Activalo en los ajustes del celular.',
    'no-disponible': 'En este dispositivo no podemos usar el micrófono.',
    error: 'No pudimos abrir el micrófono. Probá salir y volver a entrar.',
  });
  assert.ok(Object.keys(mensajesDeEjercicio('tus notas')).every(microfonoCaido));
});
