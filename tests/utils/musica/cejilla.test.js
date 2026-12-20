import { test } from 'node:test';
import assert from 'node:assert';
import {
  detectarCejillas, enCejilla, cejillasDeSecuencia, ordenDeRevision, objetivoDeCuerda, consejoDeCuerda, resumenRevision, TEXTO_TODAS_BIEN,
} from '../../../src/utils/musica/cejilla.js';

const p = (cuerda, traste, dedo) => (dedo ? { cuerda, traste, dedo } : { cuerda, traste });

test('Fa con cejilla: una barra del dedo 1 en el traste 1, de la 6ta a la 1ra', () => {
  const fa = [p(6, 1, 1), p(5, 3, 3), p(4, 3, 4), p(3, 2, 2), p(2, 1, 1), p(1, 1, 1)];
  assert.deepStrictEqual(detectarCejillas(fa), [{ dedo: 1, traste: 1, desde: 6, hasta: 1 }]);
});

test('la barra cubre todo el rango aunque solo vengan los extremos', () => {
  const fa = [p(6, 1, 1), p(5, 3, 3), p(4, 3, 4), p(3, 2, 2), p(1, 1, 1)];
  const cejillas = detectarCejillas(fa);
  assert.deepStrictEqual(cejillas, [{ dedo: 1, traste: 1, desde: 6, hasta: 1 }]);
  assert.ok(enCejilla(cejillas, 2, 1));
  assert.ok(!enCejilla(cejillas, 5, 3));
});

test('Fa sin cejilla: el dedo 1 aprieta 1ra y 2da (media cejilla)', () => {
  const fa = [p(4, 3, 3), p(3, 2, 2), p(2, 1, 1), p(1, 1, 1)];
  assert.deepStrictEqual(detectarCejillas(fa), [{ dedo: 1, traste: 1, desde: 2, hasta: 1 }]);
});

test('acordes abiertos sin dedo repetido no tienen cejilla', () => {
  const lam = [p(5, 0), p(4, 2, 2), p(3, 2, 3), p(2, 1, 1), p(1, 0)];
  assert.deepStrictEqual(detectarCejillas(lam), []);
});

test('sin dedo indicado no se adivina una cejilla', () => {
  assert.deepStrictEqual(detectarCejillas([p(2, 1), p(1, 1)]), []);
});

test('una cuerda al aire en el medio impide la cejilla', () => {
  assert.deepStrictEqual(detectarCejillas([p(3, 2, 1), p(2, 0), p(1, 2, 1)]), []);
});

test('datos inválidos devuelven lista vacía', () => {
  assert.deepStrictEqual(detectarCejillas(undefined), []);
  assert.deepStrictEqual(detectarCejillas([null, {}]), []);
});

const nota = (cuerda, traste, dedo) => ({ tipo: 'nota', posiciones: [p(cuerda, traste, dedo)] });
const acorde = (posiciones) => ({ tipo: 'acorde', posiciones });

test('"Tu primera cejilla": seis notas con el dedo 1 en el traste 3 forman la cejilla', () => {
  const secuencia = [6, 5, 4, 3, 2, 1].map((c) => nota(c, 3, 1));
  assert.deepStrictEqual(cejillasDeSecuencia(secuencia), [{ dedo: 1, traste: 3, desde: 6, hasta: 1 }]);
});

test('"Si menor con cejilla": la cejilla sale del acorde y cubre la nota de la 5ta', () => {
  const sim = acorde([p(5, 2, 1), p(4, 4, 3), p(3, 4, 4), p(2, 3, 2), p(1, 2, 1)]);
  const cejillas = cejillasDeSecuencia([nota(5, 2, 1), nota(4, 4, 3), nota(2, 3, 2), sim]);
  assert.deepStrictEqual(cejillas, [{ dedo: 1, traste: 2, desde: 5, hasta: 1 }]);
  assert.ok(enCejilla(cejillas, 5, 2));
  assert.ok(!enCejilla(cejillas, 4, 4));
});

test('una escala (un dedo por traste en varias cuerdas) no es una cejilla', () => {
  const escala = [nota(6, 3, 2), nota(5, 0), nota(5, 2, 1), nota(5, 3, 2), nota(4, 0), nota(4, 2, 1)];
  assert.deepStrictEqual(cejillasDeSecuencia(escala), []);
});

// ---- Revisión cuerda por cuerda ----

const FA_COMPLETO = [p(1, 1, 1), p(2, 1, 1), p(3, 2, 2), p(4, 3, 4), p(5, 3, 3), p(6, 1, 1)];

test('la revisión va de la cuerda más grave a la más aguda, sin repetir', () => {
  const orden = ordenDeRevision([...FA_COMPLETO, p(1, 1, 1)]);
  assert.deepStrictEqual(orden.map((x) => x.cuerda), [6, 5, 4, 3, 2, 1]);
});

test('la revisión descarta posiciones inválidas y pasa los números a número', () => {
  const orden = ordenDeRevision([{ cuerda: '2', traste: '1', dedo: 1 }, { cuerda: 9, traste: 1 }, null]);
  assert.deepStrictEqual(orden, [{ cuerda: 2, traste: 1, dedo: 1 }]);
  assert.deepStrictEqual(ordenDeRevision(undefined), []);
});

test('el objetivo de una cuerda es la nota que suena en esa posición', () => {
  const objetivo = objetivoDeCuerda({ cuerda: 6, traste: 1, dedo: 1 });
  assert.strictEqual(objetivo.tipo, 'nota');
  assert.strictEqual(objetivo.nombre, 'Fa');
  assert.deepStrictEqual(objetivo.midis, [41]);
  assert.deepStrictEqual(objetivo.posiciones, [{ cuerda: 6, traste: 1, dedo: 1 }]);
  assert.strictEqual(objetivoDeCuerda({ cuerda: 7, traste: 0 }), null);
});

test('consejo de una cuerda que aprieta la cejilla: el índice', () => {
  const cejillas = detectarCejillas(FA_COMPLETO);
  assert.strictEqual(
    consejoDeCuerda(p(2, 1, 1), cejillas),
    'La cuerda 2 suena apagada: apretá el índice más cerca del traste y girá un poco el dedo hacia el costado duro.',
  );
});

test('consejo de una cuerda que aprieta otro dedo, aunque esté dentro de la barra', () => {
  const cejillas = detectarCejillas(FA_COMPLETO);
  const consejo = consejoDeCuerda(p(5, 3, 3), cejillas);
  assert.match(consejo, /^La cuerda 5 suena apagada/);
  assert.match(consejo, /dedo 3/);
  assert.doesNotMatch(consejo, /índice/);
});

test('consejo de una cuerda al aire: que ningún dedo la roce', () => {
  assert.match(consejoDeCuerda(p(5, 0), []), /al aire suena apagada/);
});

test('resumen: todas bien', () => {
  const resultados = [6, 5, 4, 3, 2, 1].map((cuerda) => ({ cuerda, bien: true }));
  assert.deepStrictEqual(resumenRevision(resultados, FA_COMPLETO), { todasBien: true, consejos: [TEXTO_TODAS_BIEN] });
});

test('resumen: un consejo por cada cuerda que sonó mal, en el orden tocado', () => {
  const resultados = [{ cuerda: 6, bien: true }, { cuerda: 5, bien: false }, { cuerda: 2, bien: false }];
  const { todasBien, consejos } = resumenRevision(resultados, FA_COMPLETO);
  assert.strictEqual(todasBien, false);
  assert.strictEqual(consejos.length, 2);
  assert.match(consejos[0], /^La cuerda 5 .*dedo 3/);
  assert.match(consejos[1], /^La cuerda 2 .*índice/);
});
