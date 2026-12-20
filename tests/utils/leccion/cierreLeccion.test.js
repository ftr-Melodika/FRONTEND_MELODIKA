// Pruebas del cierre de una lección. Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import { cierreDeLeccion, estadoAlTerminar, AVISO_RACHA_FALLIDA } from '../../../src/utils/leccion/cierreLeccion.js';

test('cierre: una lección de muestra no promete XP', () => {
  const c = cierreDeLeccion({ deMuestra: true, xpLeccion: 150 });
  assert.doesNotMatch(c.mensaje, /150|Ganaste/);
});

test('cierre: lección completada con XP del backend', () => {
  const c = cierreDeLeccion({ xpGanada: 30, xpLeccion: 10 });
  assert.strictEqual(c.titulo, '¡Lección completada!');
  assert.strictEqual(c.mensaje, 'Ganaste 30 XP.');
});

test('cierre: si el backend no informó XP se usa el de la lección, y si tampoco, 0', () => {
  assert.strictEqual(cierreDeLeccion({ xpLeccion: 10 }).mensaje, 'Ganaste 10 XP.');
  assert.strictEqual(cierreDeLeccion({}).mensaje, 'Ganaste 0 XP.');
});

test('cierre: curso completado lleva la marca para desbloquear el siguiente', () => {
  const c = cierreDeLeccion({ cursoCompletado: true, xpGanada: 50 });
  assert.strictEqual(c.titulo, '¡Curso completado!');
  assert.strictEqual(c.cursoCompletado, true);
  assert.match(c.mensaje, /Ganaste 50 XP y terminaste el curso/);
});

test('cierre: ya completada no suma XP y gana a "curso completado"', () => {
  const c = cierreDeLeccion({ yaCompletada: true, cursoCompletado: true });
  assert.strictEqual(c.titulo, '¡Bien repasado!');
  assert.strictEqual(c.cursoCompletado, undefined);
});

test('cierre: salteada, con y sin "No me sale"', () => {
  assert.strictEqual(cierreDeLeccion({ quedoOmitida: true }).titulo, 'Lección salteada');
  const sin = cierreDeLeccion({ quedoOmitida: true, noMeSale: true });
  assert.match(sin.mensaje, /Seguís con el curso/);
  const con = cierreDeLeccion({ quedoOmitida: true, noMeSale: true, acordePrevio: 'Em' });
  assert.match(con.mensaje, /Seguís con el Em que ya te sale/);
});

test('cierre: el aviso de racha se agrega al final cuando corresponde', () => {
  assert.ok(cierreDeLeccion({ xpGanada: 5, avisoRacha: AVISO_RACHA_FALLIDA }).mensaje.endsWith(AVISO_RACHA_FALLIDA));
  assert.ok(!cierreDeLeccion({ quedoOmitida: true, avisoRacha: AVISO_RACHA_FALLIDA }).mensaje.includes('racha'));
});

test('estadoAlTerminar: omitida, saltear una ya completada y completada normal', () => {
  assert.deepStrictEqual(estadoAlTerminar({ quedoOmitida: true, omitida: true }), { estado: 'completada', omitida: true });
  assert.strictEqual(estadoAlTerminar({ quedoOmitida: false, omitida: true }), null);
  assert.deepStrictEqual(estadoAlTerminar({ quedoOmitida: false, omitida: false }), { estado: 'completada', omitida: false });
});

test('"No me sale" con clase de cambios: avisa que se sigue con los cambios', () => {
  const cierre = cierreDeLeccion({ noMeSale: true, acordeDestino: 'Fa' });
  assert.strictEqual(cierre.titulo, '¡Tranqui!');
  assert.match(cierre.mensaje, /cambios con el Fa/);
});

test('curso aprobado con clases pendientes: se desbloquea el siguiente y avisa que quedan pendientes', () => {
  const c = cierreDeLeccion({ cursoCompletado: true, conPendientes: true, xpGanada: 40 });
  assert.strictEqual(c.titulo, '¡Curso aprobado!');
  assert.strictEqual(c.cursoCompletado, true);
  assert.match(c.mensaje, /se desbloqueó el siguiente curso/);
  assert.match(c.mensaje, /clases pendientes/);
});

test('una clase salteada avisa que queda pendiente', () => {
  assert.match(cierreDeLeccion({ quedoOmitida: true }).mensaje, /Queda pendiente/);
});
