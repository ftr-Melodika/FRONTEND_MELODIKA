// Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import { acordesDeContexto, agruparConsignas, repiteAcorde, cuerdasARevisar } from '../../../src/utils/musica/acordes.js';

test('acordesDeContexto: cada nota del acorde perfecto muestra la forma entera del acorde', () => {
  const nota = (cuerda, traste) => ({ tipo: 'nota', posiciones: [{ cuerda, traste }] });
  const lam = { tipo: 'acorde', nombre: 'Lam', posiciones: [{ cuerda: 5, traste: 0 }, { cuerda: 4, traste: 2, dedo: 2 }, { cuerda: 3, traste: 2, dedo: 3 }, { cuerda: 2, traste: 1, dedo: 1 }, { cuerda: 1, traste: 0 }] };
  const contexto = acordesDeContexto([nota(5, 0), nota(4, 2), nota(2, 1), lam]);
  assert.deepStrictEqual(contexto, [lam.posiciones, lam.posiciones, lam.posiciones, null]);
});

test('agruparConsignas: un acorde cuerda por cuerda es una sola consigna', () => {
  const nota = (cuerda, traste) => ({ tipo: 'nota', posiciones: [{ cuerda, traste }] });
  const lam = { tipo: 'acorde', nombre: 'Lam', posiciones: [{ cuerda: 5, traste: 0 }, { cuerda: 4, traste: 2 }, { cuerda: 1, traste: 0 }] };
  const re = { tipo: 'acorde', nombre: 'Re', posiciones: [{ cuerda: 4, traste: 0 }, { cuerda: 3, traste: 2 }] };
  // Dos acordes con sus cuerdas: dos consignas
  assert.deepStrictEqual(
    agruparConsignas([nota(5, 0), nota(4, 2), nota(1, 0), lam, nota(4, 0), nota(3, 2), re]),
    [{ desde: 0, hasta: 3 }, { desde: 4, hasta: 6 }],
  );
  // Un cambio de ida y vuelta es una sola consigna, aunque se repita
  assert.deepStrictEqual(agruparConsignas([lam, re, lam, re, lam]), [{ desde: 0, hasta: 4, cambio: ['Lam', 'Re'] }]);
  // Dos cambios seguidos: dos consignas
  const mi = { tipo: 'acorde', nombre: 'Mi', posiciones: [{ cuerda: 3, traste: 1 }] };
  assert.deepStrictEqual(agruparConsignas([lam, re, lam, re, mi, re]), [
    { desde: 0, hasta: 3, cambio: ['Lam', 'Re'] },
    { desde: 4, hasta: 4 },
    { desde: 5, hasta: 5 },
  ]);
  // Dos acordes sin ida y vuelta, y notas sueltas: una consigna cada uno
  assert.deepStrictEqual(agruparConsignas([lam, re]), [{ desde: 0, hasta: 0 }, { desde: 1, hasta: 1 }]);
  assert.deepStrictEqual(agruparConsignas([nota(6, 3), nota(1, 0)]), [{ desde: 0, hasta: 0 }, { desde: 1, hasta: 1 }]);
});

test('acordesDeContexto: una nota que no es del acorde siguiente (un riff) se muestra sola', () => {
  const nota = (cuerda, traste) => ({ tipo: 'nota', posiciones: [{ cuerda, traste }] });
  const re = { tipo: 'acorde', nombre: 'Re', posiciones: [{ cuerda: 4, traste: 0 }, { cuerda: 3, traste: 2, dedo: 1 }, { cuerda: 2, traste: 3, dedo: 3 }, { cuerda: 1, traste: 2, dedo: 2 }] };
  assert.deepStrictEqual(acordesDeContexto([nota(6, 3), re]), [null, null]);
  assert.deepStrictEqual(acordesDeContexto([nota(1, 0), nota(1, 1), nota(1, 3)]), [null, null, null]);
});

test('acordesDeContexto: una nota que trae la forma de su acorde la muestra aunque el acorde no esté en la secuencia', () => {
  const forma = [{ cuerda: 4, traste: 0 }, { cuerda: 3, traste: 2, dedo: 1 }];
  const conForma = (cuerda, traste) => ({ tipo: 'nota', nombre: 'x', posiciones: [{ cuerda, traste }], formaAcorde: forma });
  const secuencia = [conForma(4, 0), conForma(3, 2)];
  assert.deepStrictEqual(acordesDeContexto(secuencia), [forma, forma]);
  // Las dos son un solo grupo: el acorde se toca cuerda por cuerda aunque no haya un paso de acorde
  assert.deepStrictEqual(agruparConsignas(secuencia), [{ desde: 0, hasta: 1 }]);
});

test('repiteAcorde: el mismo acorde dos veces seguidas, aunque las cuerdas vengan en otro orden', () => {
  const rem = { tipo: 'acorde', nombre: 'Rem', posiciones: [{ cuerda: 4, traste: 0 }, { cuerda: 3, traste: 2, dedo: 2 }] };
  const remDesordenado = { ...rem, posiciones: [...rem.posiciones].reverse() };
  const lam = { tipo: 'acorde', nombre: 'Lam', posiciones: [{ cuerda: 5, traste: 0 }] };
  const nota = { tipo: 'nota', nombre: 'Re', posiciones: [{ cuerda: 4, traste: 0 }] };
  assert.strictEqual(repiteAcorde([rem, remDesordenado, rem], 0), true);
  assert.strictEqual(repiteAcorde([rem, rem, rem], 2), false); // El último no tiene siguiente
  assert.strictEqual(repiteAcorde([rem, lam], 0), false);
  assert.strictEqual(repiteAcorde([nota, nota], 0), false); // Solo acordes
});

test('cuerdasARevisar: en el Fa con cejilla, la nota Fa está en la 6ta, la 4ta y la 1ra', () => {
  const fa = [{ cuerda: 6, traste: 1 }, { cuerda: 5, traste: 3 }, { cuerda: 4, traste: 3 }, { cuerda: 3, traste: 2 }, { cuerda: 2, traste: 1 }, { cuerda: 1, traste: 1 }];
  assert.deepStrictEqual(cuerdasARevisar(['Fa'], fa), [6, 4, 1]);
  assert.deepStrictEqual(cuerdasARevisar(['La'], fa), [3]);
  assert.deepStrictEqual(cuerdasARevisar(['Do', 'La'], fa), [5, 3, 2]);
});

test('cuerdasARevisar: sin notas o con datos inválidos no devuelve nada', () => {
  assert.deepStrictEqual(cuerdasARevisar([], [{ cuerda: 1, traste: 0 }]), []);
  assert.deepStrictEqual(cuerdasARevisar(['Mi'], null), []);
  assert.deepStrictEqual(cuerdasARevisar(['Mi'], [{ cuerda: 9, traste: 0 }]), []);
});
