import { test } from 'node:test';
import assert from 'node:assert';
import {
  esPracticaDeCambios, crearSeguimientoCambios, registrarAcierto, registrarFallo, textoDelSeguimiento, EVENTO, MOTIVO,
} from '../../../src/utils/leccion/cambios.js';

const acorde = (nombre) => ({ tipo: 'acorde', nombre, posiciones: [] });
const nota = (nombre) => ({ tipo: 'nota', nombre, posiciones: [] });
const cambios = ['Mim', 'Mi', 'Mim', 'Mi', 'Mim'].map(acorde);

// Recorre una pasada entera con `msPorCambio` entre acorde y acorde
function pasada(seguimiento, { desde = 0, msPorCambio = 1000, total = 5 } = {}) {
  let s = seguimiento;
  for (let i = 0; i < total; i += 1) s = registrarAcierto(s, { indice: i, total, ahora: desde + i * msPorCambio });
  return s;
}

test('esPracticaDeCambios: acordes que alternan', () => {
  assert.strictEqual(esPracticaDeCambios(cambios), true);
  assert.strictEqual(esPracticaDeCambios(['Do', 'Sol', 'Lam'].map(acorde)), true);
});

test('esPracticaDeCambios: no si hay notas, un solo acorde, repetidos seguidos o nada', () => {
  assert.strictEqual(esPracticaDeCambios([acorde('Mi'), nota('Mi')]), false);
  assert.strictEqual(esPracticaDeCambios([acorde('Mi')]), false);
  assert.strictEqual(esPracticaDeCambios([acorde('Mi'), acorde('Mi'), acorde('Mi')]), false);
  assert.strictEqual(esPracticaDeCambios([acorde('Mi'), acorde('Mi'), acorde('La')]), false);
  assert.strictEqual(esPracticaDeCambios([]), false);
  assert.strictEqual(esPracticaDeCambios(null), false);
});

test('dos pasadas limpias aprueban', () => {
  const una = pasada(crearSeguimientoCambios());
  assert.strictEqual(una.evento, EVENTO.PASADA);
  assert.strictEqual(una.pasadasLimpias, 1);
  assert.strictEqual(una.aprobado, false);
  assert.strictEqual(textoDelSeguimiento(una), '¡Pasada 1 de 2 limpia! Otra más');
  // El primer acorde de la pasada no tiene límite: arranca mucho después
  const dos = pasada(una, { desde: 60000 });
  assert.strictEqual(dos.evento, EVENTO.APROBADO);
  assert.strictEqual(dos.aprobado, true);
  assert.strictEqual(textoDelSeguimiento(dos), null);
});

test('un cambio de justo 3 s vale; uno más lento reinicia', () => {
  assert.strictEqual(pasada(crearSeguimientoCambios(), { msPorCambio: 3000 }).evento, EVENTO.PASADA);
  let s = registrarAcierto(crearSeguimientoCambios(), { indice: 0, total: 5, ahora: 0 });
  s = registrarAcierto(s, { indice: 1, total: 5, ahora: 4000 });
  assert.strictEqual(s.evento, EVENTO.REINICIA);
  assert.deepStrictEqual(s.motivo, { tipo: MOTIVO.LENTO, segundos: 4 });
  assert.strictEqual(s.pasadasFalladas, 1);
  assert.strictEqual(s.ultimoAciertoEn, null);
  assert.strictEqual(textoDelSeguimiento(s), 'Ese cambio tardó 4 s: probá de nuevo');
});

test('los segundos del cambio lento van con un decimal', () => {
  let s = registrarAcierto(crearSeguimientoCambios(), { indice: 0, total: 5, ahora: 0 });
  s = registrarAcierto(s, { indice: 1, total: 5, ahora: 3240 });
  assert.strictEqual(textoDelSeguimiento(s), 'Ese cambio tardó 3,2 s: probá de nuevo');
});

test('un error reinicia y borra las pasadas limpias', () => {
  const una = pasada(crearSeguimientoCambios());
  const fallo = registrarFallo(registrarAcierto(una, { indice: 0, total: 5, ahora: 99000 }));
  assert.strictEqual(fallo.evento, EVENTO.REINICIA);
  assert.deepStrictEqual(fallo.motivo, { tipo: MOTIVO.ERROR });
  assert.strictEqual(fallo.pasadasLimpias, 0);
  assert.strictEqual(fallo.pasadasFalladas, 1);
  assert.strictEqual(textoDelSeguimiento(fallo), 'Ese acorde no sonó bien: empezamos la pasada otra vez');
  // Después de reiniciar, el primer acorde vuelve a no tener límite
  assert.strictEqual(pasada(fallo, { desde: 500000 }).evento, EVENTO.PASADA);
});

test('con más pasadas necesarias dice cuántas faltan', () => {
  const s = pasada(crearSeguimientoCambios({ pasadasNecesarias: 3 }));
  assert.strictEqual(textoDelSeguimiento(s), '¡Pasada 1 de 3 limpia! Faltan 2');
});

test('ya aprobado, nada lo cambia', () => {
  const aprobado = pasada(pasada(crearSeguimientoCambios()));
  assert.strictEqual(registrarFallo(aprobado), aprobado);
  assert.strictEqual(registrarAcierto(aprobado, { indice: 1, total: 5, ahora: 1e9 }), aprobado);
});

test('no modifica el seguimiento anterior', () => {
  const inicial = crearSeguimientoCambios();
  registrarFallo(inicial);
  registrarAcierto(inicial, { indice: 0, total: 5, ahora: 0 });
  assert.deepStrictEqual(inicial, crearSeguimientoCambios());
});
