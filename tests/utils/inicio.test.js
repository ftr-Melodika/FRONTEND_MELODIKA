import { test } from 'node:test';
import assert from 'node:assert';
import { gruposRecientes, porcentajeProgreso, mejorPuesto, logrosConseguidos, textoNotificaciones, GRUPOS_EN_INICIO, armarNotificaciones, contarNotificaciones } from '../../src/utils/inicio.js';

test('de los grupos quedan los primeros, en el orden en que los manda el backend', () => {
  const grupos = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
  assert.deepStrictEqual(gruposRecientes(grupos).map((g) => g.id), [1, 2, 3]);
  assert.strictEqual(gruposRecientes(grupos).length, GRUPOS_EN_INICIO);
  assert.deepStrictEqual(gruposRecientes([{ id: 9 }]).map((g) => g.id), [9]);
});

test('sin lista de grupos no hay grupos', () => {
  assert.deepStrictEqual(gruposRecientes(undefined), []);
  assert.deepStrictEqual(gruposRecientes(null), []);
});

test('el progreso es el porcentaje de clases hechas, redondeado', () => {
  assert.strictEqual(porcentajeProgreso({ leccionesCompletadas: 3, totalLecciones: 10 }), 30);
  assert.strictEqual(porcentajeProgreso({ leccionesCompletadas: 1, totalLecciones: 3 }), 33);
  assert.strictEqual(porcentajeProgreso({ leccionesCompletadas: 0, totalLecciones: 8 }), 0);
  assert.strictEqual(porcentajeProgreso({ leccionesCompletadas: 12, totalLecciones: 10 }), 100);
});

test('sin los números del resumen no se inventa un progreso', () => {
  assert.strictEqual(porcentajeProgreso(null), null);
  assert.strictEqual(porcentajeProgreso({ leccionesCompletadas: 2 }), null);
  assert.strictEqual(porcentajeProgreso({ leccionesCompletadas: 0, totalLecciones: 0 }), null);
});

test('el mejor puesto es el número más chico, con el nombre de ese ranking', () => {
  const rankings = [
    { grupoNombre: 'Banda', miPosicion: 3 },
    { grupoNombre: 'Clase', rankingNombre: 'Los de la clase', miPosicion: 1 },
    { grupoNombre: 'Amigos', miPosicion: 2 },
  ];
  assert.deepStrictEqual(mejorPuesto(rankings), { puesto: 1, nombre: 'Los de la clase' });
});

test('sin rankings con puesto no hay mejor puesto', () => {
  assert.strictEqual(mejorPuesto([]), null);
  assert.strictEqual(mejorPuesto([{ grupoNombre: 'Banda', miPosicion: null }]), null);
  assert.strictEqual(mejorPuesto(undefined), null);
});

test('los logros conseguidos se cuentan sobre el total', () => {
  assert.deepStrictEqual(logrosConseguidos([{ conseguido: true }, { conseguido: false }, { conseguido: true }]), { conseguidos: 2, total: 3 });
  assert.deepStrictEqual(logrosConseguidos(undefined), { conseguidos: 0, total: 0 });
});

test('el texto de las notificaciones dice cuántas solicitudes hay', () => {
  assert.strictEqual(textoNotificaciones(0), 'No tenés notificaciones nuevas');
  assert.strictEqual(textoNotificaciones(undefined), 'No tenés notificaciones nuevas');
  assert.strictEqual(textoNotificaciones(1), 'Tenés 1 solicitud de amistad');
  assert.strictEqual(textoNotificaciones(4), 'Tenés 4 solicitudes de amistad');
});

test('armarNotificaciones: solicitudes, mensajes sin ver y clases pendientes, en ese orden', () => {
  const lista = armarNotificaciones({
    cantidadSolicitudes: 2,
    grupos: [
      { id: 'g1', nombre: 'Banda', ultimoMensaje: { createdAt: '2026-01-02T00:00:00Z', remitenteNombre: 'Ana', contenido: 'Hola' } },
      { id: 'g2', nombre: 'Visto', ultimoMensaje: { createdAt: '2026-01-01T00:00:00Z', contenido: 'x' } },
    ],
    vistos: { g2: '2026-01-01T00:00:00Z' },
    pendientes: [{ leccionId: 'l1', cursoId: 'c1', titulo: 'Do mayor', cursoTitulo: 'Acordes' }],
  });
  assert.deepStrictEqual(lista.map((n) => n.id), ['solicitudes', 'mensaje-g1', 'pendiente-l1']);
  assert.strictEqual(lista[1].detalle, 'Ana: Hola');
});

test('armarNotificaciones: sin datos no hay nada', () => {
  assert.deepStrictEqual(armarNotificaciones({}), []);
});

test('contarNotificaciones: cada solicitud y cada clase pendiente suman', () => {
  const pendientes = [{ leccionId: 'l1', cursoId: 'c1', titulo: 'Do' }];
  assert.strictEqual(contarNotificaciones({ cantidadSolicitudes: 3, pendientes }), 4);
  assert.strictEqual(contarNotificaciones({}), 0);
});
