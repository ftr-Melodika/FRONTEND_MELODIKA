import { test } from 'node:test';
import assert from 'node:assert';
import { posicionCartelito, posicionEnEsquina, posicionAlCostado, enZonaSegura, agrandarHueco, MARGEN_BORDE, SEPARACION } from '../../../src/utils/tutorial/posicionCartelito.js';

const pantalla = { ancho: 900, alto: 400 };
const cartelito = { ancho: 290, alto: 130 };

const dentroDeLaPantalla = ({ left, top }) =>
  left >= MARGEN_BORDE && top >= MARGEN_BORDE
  && left + cartelito.ancho <= pantalla.ancho - MARGEN_BORDE + 0.001
  && top + cartelito.alto <= pantalla.alto - MARGEN_BORDE + 0.001;

test('posicionCartelito: sin hueco va centrado y sin flecha', () => {
  assert.deepStrictEqual(posicionCartelito({ hueco: null, pantalla, cartelito }), { left: 305, top: 135, lado: null, flecha: null });
});

test('posicionCartelito: algo del encabezado (arriba) lleva el cartelito abajo, apuntando al objetivo', () => {
  const hueco = { x: 700, y: 10, ancho: 80, alto: 36 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.strictEqual(pos.lado, 'abajo');
  assert.strictEqual(pos.top, hueco.y + hueco.alto + SEPARACION);
  assert.ok(dentroDeLaPantalla(pos));
  // La flecha apunta al centro del objetivo
  assert.strictEqual(pos.left + pos.flecha, hueco.x + hueco.ancho / 2);
});

test('posicionCartelito: pegado al borde, el cartelito no se sale y la flecha no llega a la esquina', () => {
  const hueco = { x: 870, y: 10, ancho: 30, alto: 30 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.ok(dentroDeLaPantalla(pos));
  assert.ok(pos.flecha <= cartelito.ancho - 18);
});

test('posicionCartelito: algo alto en el medio (una tarjeta de curso) lleva el cartelito al costado', () => {
  const hueco = { x: 330, y: 90, ancho: 240, alto: 240 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.strictEqual(pos.lado, 'derecha');
  assert.strictEqual(pos.left, hueco.x + hueco.ancho + SEPARACION);
  assert.ok(dentroDeLaPantalla(pos));
});

test('posicionCartelito: si a la derecha no entra, va a la izquierda', () => {
  const hueco = { x: 600, y: 60, ancho: 280, alto: 300 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito });
  assert.strictEqual(pos.lado, 'izquierda');
  assert.strictEqual(pos.left + cartelito.ancho + SEPARACION, hueco.x);
});

test('posicionCartelito: si no entra en ningún lado, va centrado', () => {
  const hueco = { x: 0, y: 0, ancho: 900, alto: 400 };
  assert.strictEqual(posicionCartelito({ hueco, pantalla, cartelito }).lado, null);
});

test('posicionCartelito: con anchoMinimo, si no entra con su ancho va más angosto al costado con más lugar', () => {
  // Como el menú de pausa: ancho y en el medio, con 266 de cada lado (no entra uno de 290)
  const hueco = { x: 266, y: 40, ancho: 368, alto: 320 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito, anchoMinimo: 200 });
  assert.strictEqual(pos.lado, 'derecha');
  assert.strictEqual(pos.ancho, 266 - SEPARACION - MARGEN_BORDE);
  assert.strictEqual(pos.left, hueco.x + hueco.ancho + SEPARACION);
  assert.ok(pos.left + pos.ancho <= pantalla.ancho - MARGEN_BORDE);
});

// El menú de pausa (320 + el relleno del hueco) va en el centro de la pantalla entera, con o sin zona segura.
// En cualquier celular el cartelito tiene que quedar al costado, sin pisarlo ni salirse de la zona segura.
const ANCHO_MINIMO = 110; // ANCHO_MINIMO_CARTELITO (CartelitoTutorial.js no se puede importar en node)
const CELULARES = [
  { nombre: 'iPhone 15 (isla dinámica)', ancho: 852, alto: 393, zona: { izq: 59, der: 59, abajo: 21 } },
  { nombre: 'iPhone 13 (muesca)', ancho: 844, alto: 390, zona: { izq: 47, der: 47, abajo: 21 } },
  { nombre: 'iPhone SE', ancho: 667, alto: 375, zona: {} },
  { nombre: 'Android chico con la barra de botones al costado', ancho: 640, alto: 360, zona: { der: 48 } },
  { nombre: 'Android con cámara en la pantalla', ancho: 915, alto: 412, zona: { izq: 32 } },
];
for (const cel of CELULARES) {
  test('posicionCartelito: el paso del menú de pausa queda al costado en ' + cel.nombre, () => {
    const ancho = 332;
    const hueco = { x: (cel.ancho - ancho) / 2, y: 30, ancho, alto: cel.alto - 60 };
    const pos = enZonaSegura(posicionCartelito, { hueco, pantalla: cel, cartelito, anchoMinimo: ANCHO_MINIMO }, cel.zona);
    const anchoFinal = pos.ancho ?? cartelito.ancho;
    assert.ok(pos.lado === 'derecha' || pos.lado === 'izquierda', 'al costado, no encima');
    assert.ok(pos.left >= hueco.x + hueco.ancho || pos.left + anchoFinal <= hueco.x, 'no pisa el menú de pausa');
    assert.ok(pos.left >= (cel.zona.izq ?? 0), 'no se mete en la zona del borde izquierdo');
    assert.ok(pos.left + anchoFinal <= cel.ancho - (cel.zona.der ?? 0), 'no se mete en la zona del borde derecho');
  });
}

test('posicionCartelito: con anchoMinimo, si tampoco entra angosto, va centrado', () => {
  const hueco = { x: 150, y: 40, ancho: 600, alto: 320 };
  const pos = posicionCartelito({ hueco, pantalla, cartelito, anchoMinimo: 200 });
  assert.strictEqual(pos.lado, null);
  assert.strictEqual(pos.ancho, undefined);
});

test('posicionAlCostado: siempre en la misma columna, a la derecha del menú, y baja con la opción', () => {
  const borde = 280;
  const arriba = posicionAlCostado({ hueco: { x: 10, y: 40, ancho: 250, alto: 44 }, pantalla, cartelito, borde });
  const abajo = posicionAlCostado({ hueco: { x: 10, y: 300, ancho: 250, alto: 44 }, pantalla, cartelito, borde });
  assert.strictEqual(arriba.left, borde + SEPARACION);
  assert.strictEqual(arriba.left, abajo.left);
  assert.ok(abajo.top > arriba.top);
  assert.strictEqual(arriba.lado, 'derecha');
  assert.ok(dentroDeLaPantalla(arriba));
  assert.ok(dentroDeLaPantalla(abajo));
});

test('posicionAlCostado: la flechita apunta a la opción, también cerca del borde de abajo', () => {
  const borde = 280;
  const medio = posicionAlCostado({ hueco: { x: 10, y: 150, ancho: 250, alto: 40 }, pantalla, cartelito, borde });
  assert.strictEqual(medio.top + medio.flecha, 170);
  const muyAbajo = posicionAlCostado({ hueco: { x: 10, y: 340, ancho: 250, alto: 40 }, pantalla, cartelito, borde });
  assert.strictEqual(muyAbajo.top + muyAbajo.flecha, 360);
});

test('posicionAlCostado: sin hueco va en el mismo lugar, sin flecha', () => {
  const pos = posicionAlCostado({ hueco: null, pantalla, cartelito, borde: 280 });
  assert.strictEqual(pos.left, 280 + SEPARACION);
  assert.strictEqual(pos.flecha, null);
});

test('enZonaSegura: con la isla dinámica a un costado, el cartelito no se mete debajo de ella', () => {
  const zona = { izq: 59, der: 59, arriba: 0, abajo: 21 };
  // Algo del encabezado cerca de la izquierda y pegado a la derecha (la racha)
  const izquierda = enZonaSegura(posicionCartelito, { hueco: { x: 120, y: 10, ancho: 36, alto: 36 }, pantalla, cartelito }, zona);
  const derecha = enZonaSegura(posicionCartelito, { hueco: { x: 780, y: 10, ancho: 60, alto: 36 }, pantalla, cartelito }, zona);
  assert.ok(izquierda.left >= 59 + MARGEN_BORDE);
  assert.ok(derecha.left + cartelito.ancho <= pantalla.ancho - 59 - MARGEN_BORDE);
  // La flechita sigue apuntando al centro del objetivo
  assert.strictEqual(izquierda.left + izquierda.flecha, 120 + 18);
});

test('enZonaSegura: la esquina de los pasos sin oscuro queda arriba de la barrita de abajo', () => {
  const pos = enZonaSegura(posicionEnEsquina, { pantalla, cartelito }, { izq: 59, der: 59, abajo: 21 });
  assert.strictEqual(pos.left, pantalla.ancho - 59 - MARGEN_BORDE - cartelito.ancho);
  assert.strictEqual(pos.top, pantalla.alto - 21 - MARGEN_BORDE - cartelito.alto);
});

test('enZonaSegura: en el menú lateral, el borde se mide igual y la columna no cambia', () => {
  const sin = posicionAlCostado({ hueco: { x: 70, y: 100, ancho: 200, alto: 40 }, pantalla, cartelito, borde: 339 });
  const con = enZonaSegura(posicionAlCostado, { hueco: { x: 70, y: 100, ancho: 200, alto: 40 }, pantalla, cartelito, borde: 339 }, { izq: 59, der: 59 });
  assert.strictEqual(con.left, sin.left);
  assert.strictEqual(con.top, sin.top);
});

test('enZonaSegura: sin zona (Android sin recorte) da lo mismo que la cuenta sola', () => {
  const hueco = { x: 330, y: 90, ancho: 240, alto: 240 };
  assert.deepStrictEqual(enZonaSegura(posicionCartelito, { hueco, pantalla, cartelito }, null), posicionCartelito({ hueco, pantalla, cartelito }));
});

test('agrandarHueco: suma el relleno sin salirse de la pantalla', () => {
  assert.deepStrictEqual(agrandarHueco({ x: 100, y: 50, ancho: 40, alto: 20 }, pantalla, 6), { x: 94, y: 44, ancho: 52, alto: 32 });
  assert.deepStrictEqual(agrandarHueco({ x: 2, y: 0, ancho: 40, alto: 20 }, pantalla, 6), { x: 0, y: 0, ancho: 48, alto: 26 });
  assert.deepStrictEqual(agrandarHueco({ x: 880, y: 390, ancho: 20, alto: 10 }, pantalla, 6), { x: 874, y: 384, ancho: 26, alto: 16 });
});

test('posicionEnEsquina: abajo a la derecha, dentro de la pantalla y sin flecha', () => {
  const posicion = posicionEnEsquina({ pantalla, cartelito });
  assert.deepStrictEqual(posicion, { left: 600, top: 260, lado: null, flecha: null });
  assert.ok(dentroDeLaPantalla(posicion));
});

test('posicionEnEsquina: en una pantalla más chica que el cartelito no se sale por arriba ni por la izquierda', () => {
  const posicion = posicionEnEsquina({ pantalla: { ancho: 200, alto: 100 }, cartelito });
  assert.strictEqual(posicion.left, MARGEN_BORDE);
  assert.strictEqual(posicion.top, MARGEN_BORDE);
});
