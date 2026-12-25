import { test } from 'node:test';
import assert from 'node:assert';
import { cursoPendiente, cursoDestacado, cursoAprobado, tienePendientes, pendienteParaAvisar, preguntaDePendiente, avanceDelCurso, cursoAnteriorConPendientes } from '../../../src/utils/leccion/cursos.js';

const terminado = { id: 'a', desbloqueado: true, completado: true };
const enMarcha = { id: 'b', desbloqueado: true, completado: false };
const siguiente = { id: 'c', desbloqueado: true, completado: false };
const bloqueado = { id: 'd', desbloqueado: false, completado: false };

test('el pendiente es el primero desbloqueado sin terminar', () => {
  assert.strictEqual(cursoPendiente([terminado, enMarcha, siguiente, bloqueado]), enMarcha);
  assert.strictEqual(cursoDestacado([terminado, enMarcha, siguiente, bloqueado]), enMarcha);
});

test('con todo lo desbloqueado terminado no hay pendiente y se destaca el primero desbloqueado', () => {
  const otroTerminado = { id: 'e', desbloqueado: true, completado: true };
  assert.strictEqual(cursoPendiente([terminado, otroTerminado, bloqueado]), null);
  assert.strictEqual(cursoDestacado([terminado, otroTerminado, bloqueado]), terminado);
});

test('sin cursos desbloqueados no hay ninguno', () => {
  assert.strictEqual(cursoPendiente([bloqueado]), null);
  assert.strictEqual(cursoDestacado([bloqueado]), null);
  assert.strictEqual(cursoDestacado([]), null);
});

test('un curso aprobado con pendientes ya no es el actual: se pasa al siguiente', () => {
  const conPendientes = { id: 'p', desbloqueado: true, completado: false, aprobado: true, pendientes: 2 };
  assert.strictEqual(cursoPendiente([conPendientes, enMarcha]), enMarcha);
  assert.strictEqual(tienePendientes(conPendientes), true);
  assert.strictEqual(tienePendientes(terminado), false);
});

test('cursoAprobado usa `aprobado` y, con un backend viejo, `completado`', () => {
  assert.strictEqual(cursoAprobado({ aprobado: false, completado: true }), false);
  assert.strictEqual(cursoAprobado({ completado: true }), true);
  assert.strictEqual(cursoAprobado(null), false);
});

test('pendienteParaAvisar: la más vieja que toca avisar, con sus ids', () => {
  const a = { leccionId: 1, cursoId: 9, titulo: 'Fa completo', motivo: 'noMeSalio', avisar: false };
  const b = { leccionId: 2, cursoId: 9, titulo: 'Cambios con Fa', motivo: 'salteada', avisar: true };
  const c = { leccionId: 3, cursoId: 9, titulo: 'Otra', motivo: 'salteada', avisar: true };
  assert.strictEqual(pendienteParaAvisar([a, b, c]), b);
  assert.strictEqual(pendienteParaAvisar([a]), null);
  assert.strictEqual(pendienteParaAvisar(null), null);
});

test('preguntaDePendiente: otra vez si no salió, seguir si se salteó', () => {
  assert.strictEqual(preguntaDePendiente({ titulo: 'Fa completo', motivo: 'noMeSalio' }), '¿Probamos «Fa completo» de nuevo?');
  assert.strictEqual(preguntaDePendiente({ titulo: 'Cambios con Fa', motivo: 'salteada' }), '¿Seguimos con «Cambios con Fa»?');
  assert.strictEqual(preguntaDePendiente({}), null);
});

test('el avance del curso cuenta las clases hechas y no pasa del 100 %', () => {
  assert.deepStrictEqual(avanceDelCurso({ totalLecciones: 10, leccionesCompletadas: 6 }), { total: 10, hechas: 6, porcentaje: 60 });
  assert.strictEqual(avanceDelCurso({ totalLecciones: 4, leccionesCompletadas: 9 }).porcentaje, 100);
});

test('sin el avance en la lista de cursos no hay barra', () => {
  assert.strictEqual(avanceDelCurso({ nombre: 'Acordes' }), null);
  assert.strictEqual(avanceDelCurso({ totalLecciones: 0, leccionesCompletadas: 0 }), null);
  assert.strictEqual(avanceDelCurso(null), null);
});

test('cursoAnteriorConPendientes: solo el de justo antes y si le quedan clases', () => {
  const cursos = [{ id: 'a', aprobado: true, pendientes: 1 }, { id: 'b', aprobado: false }, { id: 'c' }];
  assert.strictEqual(cursoAnteriorConPendientes(cursos, 'b').id, 'a');
  assert.strictEqual(cursoAnteriorConPendientes(cursos, 'c'), null);
  assert.strictEqual(cursoAnteriorConPendientes(cursos, 'a'), null);
  assert.strictEqual(cursoAnteriorConPendientes(cursos, 'zzz'), null);
});
