import test from 'node:test';
import assert from 'node:assert/strict';
import { getErrorMessage, clasificarError, crearErrorApp, esMensajeApto, debeReintentar, registrarDetectorInternet, MENSAJES_ERROR } from '../../src/utils/errorUtils.js';

const conRespuesta = (status, data) => ({ response: { status, data } });

test('sin respuesta del servidor es un error de conexión', () => {
  const error = { request: {}, message: 'Network Error' };
  assert.equal(clasificarError(error), 'conexion');
  assert.equal(getErrorMessage(error), MENSAJES_ERROR.conexion);
});

test('el timeout de axios también es conexión y no muestra el texto técnico', () => {
  const error = { code: 'ECONNABORTED', message: 'timeout of 10000ms exceeded' };
  assert.equal(getErrorMessage(error), MENSAJES_ERROR.conexion);
});

test('un 500 nunca muestra el mensaje del backend', () => {
  const error = conRespuesta(500, { message: 'duplicate key value violates unique constraint' });
  assert.equal(clasificarError(error), 'servidor');
  assert.equal(getErrorMessage(error), MENSAJES_ERROR.servidor);
});

test('una página HTML (ngrok caído) es error del servidor, sin mostrar el código', () => {
  const error = conRespuesta(404, '<!DOCTYPE html><html>...</html>');
  assert.equal(getErrorMessage(error), MENSAJES_ERROR.servidor);
  assert.doesNotMatch(getErrorMessage(error), /404/);
});

test('un 4xx con mensaje apto muestra el del backend', () => {
  const error = conRespuesta(404, { success: false, message: 'No existe un usuario con ese nombre.' });
  assert.equal(clasificarError(error), 'negocio');
  assert.equal(getErrorMessage(error), 'No existe un usuario con ese nombre.');
});

test('un 4xx con mensaje técnico usa el texto propio según el código', () => {
  assert.equal(getErrorMessage(conRespuesta(400, { message: 'ValidationError: "email" is required at /api/auth' })), MENSAJES_ERROR[400]);
  assert.equal(getErrorMessage(conRespuesta(403, {})), MENSAJES_ERROR[403]);
  assert.equal(getErrorMessage(conRespuesta(418, {})), MENSAJES_ERROR[400]);
});

test('data.error que es un objeto no se muestra como [object Object]', () => {
  assert.equal(getErrorMessage(conRespuesta(400, { error: { detalle: 'x' } })), MENSAJES_ERROR[400]);
});

test('los errores propios de la app conservan su texto, pero no los técnicos', () => {
  assert.equal(getErrorMessage(new Error('Google no devolvió una sesión válida.')), 'Google no devolvió una sesión válida.');
  assert.equal(getErrorMessage(new TypeError("Cannot read properties of null (reading 'id')")), MENSAJES_ERROR.desconocido);
  assert.equal(getErrorMessage(null), MENSAJES_ERROR.desconocido);
});

test('esMensajeApto rechaza textos vacíos, largos o técnicos', () => {
  assert.equal(esMensajeApto('Ya son amigos.'), true);
  assert.equal(esMensajeApto(''), false);
  assert.equal(esMensajeApto('a'.repeat(300)), false);
  assert.equal(esMensajeApto('Request failed with status code 500'), false);
  assert.equal(esMensajeApto('invalid JWT'), false);
  assert.equal(esMensajeApto('refreshToken requerido'), false);
  assert.equal(esMensajeApto('El campo omitida debe ser true o false.'), false);
  assert.equal(esMensajeApto("La acción debe ser 'aceptar' o 'rechazar'."), false);
  assert.equal(esMensajeApto('Unexpected token } in JSON at position 4'), false);
  assert.equal(esMensajeApto('No formás parte de este grupo.'), true);
  assert.equal(esMensajeApto('El nombre de usuario ya está en uso.'), true);
});

test('crearErrorApp guarda status, tipo y código y no se envuelve dos veces', () => {
  const error = crearErrorApp(conRespuesta(403, { message: 'Te falta confirmar tu correo.', codigo: 'EMAIL_NO_CONFIRMADO' }));
  assert.equal(error.message, 'Te falta confirmar tu correo.');
  assert.equal(error.status, 403);
  assert.equal(error.tipo, 'negocio');
  assert.equal(error.codigo, 'EMAIL_NO_CONFIRMADO');
  assert.equal(crearErrorApp(error), error);
  assert.equal(clasificarError(error), 'negocio');
});

test('debeReintentar no repite los 4xx y repite una vez la conexión', () => {
  assert.equal(debeReintentar(0, conRespuesta(404, {})), false);
  assert.equal(debeReintentar(0, { request: {} }), true);
  assert.equal(debeReintentar(1, { request: {} }), false);
  assert.equal(debeReintentar(0, crearErrorApp(conRespuesta(503, {}))), true);
});

test('con internet, si el servidor no responde (apagado o caído) es un problema del servidor', () => {
  registrarDetectorInternet(() => true);
  try {
    assert.equal(clasificarError({ request: {}, message: 'Network Error' }), 'servidor');
    assert.equal(getErrorMessage({ code: 'ECONNABORTED' }), MENSAJES_ERROR.servidor);
    assert.equal(debeReintentar(0, { request: {} }), true);
  } finally {
    registrarDetectorInternet(null);
  }
});

test('sin internet, la falta de respuesta sigue siendo un error de conexión', () => {
  registrarDetectorInternet(() => false);
  try {
    assert.equal(clasificarError({ request: {} }), 'conexion');
  } finally {
    registrarDetectorInternet(null);
  }
});
