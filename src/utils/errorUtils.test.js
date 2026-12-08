import { test } from 'node:test';
import assert from 'node:assert';
import { errorDeServidor, getErrorMessage } from './errorUtils.js';

test('errorDeServidor: conserva el mensaje, el estado y el código', () => {
  const error = errorDeServidor({ response: { status: 403, data: { message: 'Tenés que unirte.', codigo: 'NO_SOS_MIEMBRO' } } });
  assert.ok(error instanceof Error);
  assert.strictEqual(error.message, 'Tenés que unirte.');
  assert.strictEqual(error.status, 403);
  assert.strictEqual(error.codigo, 'NO_SOS_MIEMBRO');
});

test('errorDeServidor: sin respuesta no hay estado ni código', () => {
  const error = errorDeServidor({ request: {} });
  assert.strictEqual(error.status, undefined);
  assert.strictEqual(error.codigo, undefined);
  assert.match(error.message, /Revisá tu conexión/);
});

test('getErrorMessage: una página HTML no se muestra', () => {
  assert.strictEqual(getErrorMessage({ response: { status: 502, data: '<!DOCTYPE html><html></html>' } }), 'Error del servidor (502)');
});
