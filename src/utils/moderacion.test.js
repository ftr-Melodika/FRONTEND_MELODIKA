import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOTIVOS_DENUNCIA, quitarMensajesDe, sePuedeModerar } from './moderacion.js';

test('los motivos son los que acepta el backend', () => {
  assert.deepEqual(MOTIVOS_DENUNCIA.map((m) => m.id), ['spam', 'acoso', 'odio', 'sexual', 'violencia', 'otro']);
});

test('quitarMensajesDe saca solo los de ese perfil y deja los de remitente eliminado', () => {
  const mensajes = [
    { id: 1, remitente: { id: 'a' } },
    { id: 2, remitente: { id: 'b' } },
    { id: 3, remitente: null },
    { id: 4, remitente: { id: 'a' } },
  ];
  assert.deepEqual(quitarMensajesDe(mensajes, 'a').map((m) => m.id), [2, 3]);
});

test('sePuedeModerar: no mis mensajes, ni sin remitente, ni las invitaciones al ranking', () => {
  assert.equal(sePuedeModerar({ esMio: false, remitente: { id: 'a' }, tipo: 'texto' }), true);
  assert.equal(sePuedeModerar({ esMio: true, remitente: { id: 'a' }, tipo: 'texto' }), false);
  assert.equal(sePuedeModerar({ esMio: false, remitente: null, tipo: 'texto' }), false);
  assert.equal(sePuedeModerar({ esMio: false, remitente: { id: 'a' }, tipo: 'invitacion_ranking' }), false);
  assert.equal(sePuedeModerar(null), false);
});
