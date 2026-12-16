// Pruebas de la lógica del chat de grupos. Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import {
  combinar, unirOrdenado, horaDe, SIN_RANKING, traerPosteriores, textoTrasEnviar, hayInvitacionARanking, vistaPrevia,
  avisoFallaConsulta, AVISO_CHAT_SIN_CONEXION, AVISO_CHAT_SIN_ACTUALIZAR,
} from '../../../src/utils/social/mensajesChat.js';

test('combinar: no repite mensajes con el mismo id y conserva el orden', () => {
  const resultado = combinar([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'c' }]);
  assert.deepStrictEqual(resultado.map((m) => m.id), ['a', 'b', 'c']);
});

test('combinar: listas vacías', () => {
  assert.deepStrictEqual(combinar([], []), []);
  assert.deepStrictEqual(combinar([], [{ id: 1 }]), [{ id: 1 }]);
});

test('unirOrdenado: ordena por fecha aunque lleguen mezclados y sin repetir', () => {
  const actuales = [{ id: 'b', createdAt: '2026-12-02T10:05:00Z' }];
  const pagina = [
    { id: 'c', createdAt: '2026-12-02T10:10:00Z' },
    { id: 'a', createdAt: '2026-12-02T10:00:00Z' },
    { id: 'b', createdAt: '2026-12-02T10:05:00Z' },
  ];
  assert.deepStrictEqual(unirOrdenado(actuales, pagina).map((m) => m.id), ['a', 'b', 'c']);
});

test('vistaPrevia: un mensaje eliminado no muestra autor ni texto', () => {
  const ultimo = { eliminado: true, remitenteNombre: null, contenido: '' };
  assert.strictEqual(vistaPrevia(ultimo), 'Usuario eliminado: Mensaje eliminado');
});

test('avisoFallaConsulta: "sin conexión" solo si no hubo conexión', () => {
  assert.strictEqual(avisoFallaConsulta({ tipo: 'conexion' }), AVISO_CHAT_SIN_CONEXION);
  assert.strictEqual(avisoFallaConsulta({ request: {} }), AVISO_CHAT_SIN_CONEXION);
  assert.strictEqual(avisoFallaConsulta({ tipo: 'servidor', status: 500 }), AVISO_CHAT_SIN_ACTUALIZAR);
  assert.strictEqual(avisoFallaConsulta({ tipo: 'negocio', status: 403 }), AVISO_CHAT_SIN_ACTUALIZAR);
});

test('unirOrdenado: con la misma fecha respeta el orden en que llegaron', () => {
  const t = '2026-12-02T10:00:00Z';
  const resultado = unirOrdenado([{ id: 'x', createdAt: t }], [{ id: 'z', createdAt: t }, { id: 'y', createdAt: t }]);
  assert.deepStrictEqual(resultado.map((m) => m.id), ['x', 'z', 'y']);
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

// Un servidor de mentira con los mensajes 1..total
const servidor = (total, pedidos = []) => async (params) => {
  pedidos.push(params);
  const desde = params.despues;
  return Array.from({ length: Math.min(params.limit, total - desde) }, (_, i) => ({ id: desde + i + 1 }));
};

test('traerPosteriores: sigue pidiendo mientras la página venga llena', async () => {
  const pedidos = [];
  const mensajes = await traerPosteriores(servidor(250, pedidos), 0);
  assert.strictEqual(mensajes.length, 250);
  assert.deepStrictEqual(pedidos.map((p) => p.despues), [0, 100, 200]);
  assert.strictEqual(pedidos[0].limit, 100);
});

test('traerPosteriores: con una página justa pide una más y corta con la vacía', async () => {
  const pedidos = [];
  const mensajes = await traerPosteriores(servidor(4, pedidos), 0, { limite: 4 });
  assert.strictEqual(mensajes.length, 4);
  assert.strictEqual(pedidos.length, 2);
});

test('traerPosteriores: sin novedades hace un solo pedido', async () => {
  const pedidos = [];
  assert.deepStrictEqual(await traerPosteriores(servidor(7, pedidos), 7), []);
  assert.strictEqual(pedidos.length, 1);
});

test('traerPosteriores: tiene un tope de páginas', async () => {
  const mensajes = await traerPosteriores(servidor(1000), 0, { limite: 10, maximoPaginas: 3 });
  assert.strictEqual(mensajes.length, 30);
});

test('textoTrasEnviar: quita lo enviado y deja lo que se escribió después', () => {
  assert.strictEqual(textoTrasEnviar('hola', 'hola', true), '');
  assert.strictEqual(textoTrasEnviar('hola cómo va', 'hola', true), 'cómo va');
  // Borró todo y escribió otra cosa que empieza igual: queda entera
  assert.strictEqual(textoTrasEnviar('siempre', 'si', false), 'siempre');
});

test('hayInvitacionARanking', () => {
  assert.strictEqual(hayInvitacionARanking([{ tipo: 'texto' }, { tipo: 'invitacion_ranking' }]), true);
  assert.strictEqual(hayInvitacionARanking([{ tipo: 'texto' }]), false);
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
