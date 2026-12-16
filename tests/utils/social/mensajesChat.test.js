// Pruebas de la lógica del chat de grupos. Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import { combinar, horaDe, vistaPrevia, esExpulsion, SIN_RANKING, avisoFallaConsulta, AVISO_CHAT_SIN_CONEXION, AVISO_CHAT_SIN_ACTUALIZAR } from '../../../src/utils/social/mensajesChat.js';

test('combinar: no repite mensajes con el mismo id y conserva el orden', () => {
  const resultado = combinar([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'c' }]);
  assert.deepStrictEqual(resultado.map((m) => m.id), ['a', 'b', 'c']);
});

test('combinar: listas vacías', () => {
  assert.deepStrictEqual(combinar([], []), []);
  assert.deepStrictEqual(combinar([], [{ id: 1 }]), [{ id: 1 }]);
});

test('vistaPrevia: nombre y texto del último mensaje', () => {
  assert.strictEqual(vistaPrevia({ remitenteNombre: 'Ana', contenido: 'Hola' }), 'Ana: Hola');
  assert.strictEqual(vistaPrevia({ contenido: 'Hola' }), 'Usuario: Hola');
  assert.strictEqual(vistaPrevia(null), 'Todavía no hay mensajes');
});

test('vistaPrevia: un mensaje eliminado no muestra autor ni texto', () => {
  const ultimo = { eliminado: true, remitenteNombre: null, contenido: '' };
  assert.strictEqual(vistaPrevia(ultimo), 'Usuario eliminado: Mensaje eliminado');
});

test('esExpulsion: solo el 403 con codigo NO_SOS_MIEMBRO', () => {
  assert.strictEqual(esExpulsion({ status: 403, codigo: 'NO_SOS_MIEMBRO', message: 'No formás parte de este grupo.' }), true);
  assert.strictEqual(esExpulsion({ status: 403, message: 'Solo un admin del grupo puede hacer esto.' }), false);
  assert.strictEqual(esExpulsion({ status: 404, message: 'No existe' }), false);
  assert.strictEqual(esExpulsion(null), false);
});

test('avisoFallaConsulta: "sin conexión" solo si no hubo conexión', () => {
  assert.strictEqual(avisoFallaConsulta({ tipo: 'conexion' }), AVISO_CHAT_SIN_CONEXION);
  assert.strictEqual(avisoFallaConsulta({ request: {} }), AVISO_CHAT_SIN_CONEXION);
  assert.strictEqual(avisoFallaConsulta({ tipo: 'servidor', status: 500 }), AVISO_CHAT_SIN_ACTUALIZAR);
  assert.strictEqual(avisoFallaConsulta({ tipo: 'negocio', status: 403 }), AVISO_CHAT_SIN_ACTUALIZAR);
});

test('horaDe: formato HH:MM y fecha inválida da texto vacío', () => {
  assert.match(horaDe(new Date(2026, 11, 2, 9, 5)), /^09:05$/);
  assert.strictEqual(horaDe('no es una fecha'), '');
  assert.strictEqual(horaDe(undefined), '');
});

test('SIN_RANKING: no está activo ni unido', () => {
  assert.strictEqual(SIN_RANKING.activo, false);
  assert.strictEqual(SIN_RANKING.unido, false);
  assert.deepStrictEqual(SIN_RANKING.participantes, []);
});
