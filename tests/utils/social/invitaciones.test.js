import { test } from 'node:test';
import assert from 'node:assert';
import { extraerTokenInvitacion, mensajeInvitacion, hayQueVolverAElegirPerfil, estadoTrasElegirPerfil } from '../../../src/utils/social/invitaciones.js';

const TOKEN = 'Ab3_dEf-Gh1JkLmNoPqRsT';

test('extrae el token del esquema propio', () => {
  assert.strictEqual(extraerTokenInvitacion(`melodika://invitar/${TOKEN}`), TOKEN);
});

test('extrae el token en Expo Go y con parámetros', () => {
  assert.strictEqual(extraerTokenInvitacion(`exp://192.168.0.5:8081/--/invitar/${TOKEN}`), TOKEN);
  assert.strictEqual(extraerTokenInvitacion(`melodika://invitar/${TOKEN}?x=1`), TOKEN);
  assert.strictEqual(extraerTokenInvitacion(`melodika://invitar/${TOKEN}/`), TOKEN);
});

test('ignora URLs que no son invitaciones o tokens inválidos', () => {
  assert.strictEqual(extraerTokenInvitacion('melodika://home'), null);
  assert.strictEqual(extraerTokenInvitacion('melodika://invitar/corto'), null);
  assert.strictEqual(extraerTokenInvitacion('melodika://invitar/'), null);
  assert.strictEqual(extraerTokenInvitacion(null), null);
  assert.strictEqual(extraerTokenInvitacion(undefined), null);
});

test('mensajeInvitacion incluye el nombre y el link', () => {
  const texto = mensajeInvitacion('Ana', `melodika://invitar/${TOKEN}`);
  assert.ok(texto.includes('Ana') && texto.includes(`melodika://invitar/${TOKEN}`));
});

test('con un link se vuelve a elegir perfil, salvo que ya se esté eligiendo', () => {
  assert.ok(hayQueVolverAElegirPerfil(['Home']));
  assert.ok(hayQueVolverAElegirPerfil(['Home', 'Leccion']));
  assert.ok(!hayQueVolverAElegirPerfil(['SelectUser']));
  assert.ok(!hayQueVolverAElegirPerfil(['SelectUser', 'CreateUser']));
  assert.ok(!hayQueVolverAElegirPerfil([]));
});

test('después de elegir perfil: Inicio, y la invitación encima si había una', () => {
  assert.deepStrictEqual(estadoTrasElegirPerfil(null), { index: 0, routes: [{ name: 'Home', params: undefined }] });
  assert.deepStrictEqual(estadoTrasElegirPerfil(TOKEN, { bienvenida: true }), {
    index: 1,
    routes: [{ name: 'Home', params: { bienvenida: true } }, { name: 'InvitacionAmigo', params: { token: TOKEN } }],
  });
});
