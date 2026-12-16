import { test } from 'node:test';
import assert from 'node:assert';
import { nombreDeBloqueado, quitarMensajesDe, sePuedeModerar } from '../../../src/utils/social/moderacion.js';

const ajeno = { id: 1, esMio: false, remitente: { id: 'ana' }, contenido: 'hola' };

test('sePuedeModerar: solo mensajes escritos por otra persona que existe', () => {
  assert.strictEqual(sePuedeModerar(ajeno), true);
  assert.strictEqual(sePuedeModerar({ ...ajeno, esMio: true }), false);
  assert.strictEqual(sePuedeModerar({ ...ajeno, remitente: null }), false);
  assert.strictEqual(sePuedeModerar({ ...ajeno, eliminado: true }), false);
  assert.strictEqual(sePuedeModerar({ ...ajeno, tipo: 'invitacion_ranking' }), false);
  assert.strictEqual(sePuedeModerar(null), false);
});

test('quitarMensajesDe: saca solo los de esa persona', () => {
  const otro = { id: 2, remitente: { id: 'beto' } };
  const eliminado = { id: 3, remitente: null };
  assert.deepStrictEqual(quitarMensajesDe([ajeno, otro, eliminado], 'ana'), [otro, eliminado]);
});

test('nombreDeBloqueado: nombre, usuario o perfil eliminado', () => {
  assert.strictEqual(nombreDeBloqueado({ nombre: 'Ana', username: 'ana' }), 'Ana');
  assert.strictEqual(nombreDeBloqueado({ nombre: null, username: 'ana' }), '@ana');
  assert.strictEqual(nombreDeBloqueado({ nombre: null, username: null }), 'Perfil eliminado');
});
