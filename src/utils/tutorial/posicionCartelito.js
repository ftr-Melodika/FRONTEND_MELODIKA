// Archivo: src/utils/tutorial/posicionCartelito.js
// Dónde va el cartelito del tutorial: al lado de lo iluminado (el "hueco"), del lado donde entre,
// sin salirse de la pantalla. Todo en puntos de pantalla, con el origen arriba a la izquierda.
// Se prueba en posicionCartelito.test.js.

export const MARGEN_BORDE = 10; // Distancia mínima del cartelito a los bordes de la pantalla
export const SEPARACION = 14; // Del hueco al cartelito (ahí va la flechita)
export const RELLENO_HUECO = 6; // Cuánto se agranda el hueco alrededor del objetivo
const MARGEN_FLECHA = 18; // La flechita no llega a las esquinas redondeadas del cartelito

// Lados en orden de preferencia: la app es apaisada y casi todo está arriba (encabezado) o en el medio
const LADOS = ['abajo', 'arriba', 'derecha', 'izquierda'];

const limitar = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), Math.max(minimo, maximo));

// El hueco un poco más grande que el objetivo, sin salirse de la pantalla
export function agrandarHueco(hueco, pantalla, relleno = RELLENO_HUECO) {
  const x = Math.max(0, hueco.x - relleno);
  const y = Math.max(0, hueco.y - relleno);
  return {
    x,
    y,
    ancho: Math.min(pantalla.ancho, hueco.x + hueco.ancho + relleno) - x,
    alto: Math.min(pantalla.alto, hueco.y + hueco.alto + relleno) - y,
  };
}

function centrado(pantalla, cartelito) {
  return {
    left: Math.max(MARGEN_BORDE, (pantalla.ancho - cartelito.ancho) / 2),
    top: Math.max(MARGEN_BORDE, (pantalla.alto - cartelito.alto) / 2),
    lado: null,
    flecha: null,
  };
}

function entra(lado, hueco, pantalla, cartelito) {
  const necesario = (lado === 'abajo' || lado === 'arriba' ? cartelito.alto : cartelito.ancho) + SEPARACION + MARGEN_BORDE;
  const espacio = {
    abajo: pantalla.alto - (hueco.y + hueco.alto),
    arriba: hueco.y,
    derecha: pantalla.ancho - (hueco.x + hueco.ancho),
    izquierda: hueco.x,
  }[lado];
  return espacio >= necesario;
}

// hueco: { x, y, ancho, alto } o null (sin objetivo: el cartelito va al centro, sin flecha)
// pantalla y cartelito: { ancho, alto }
// anchoMinimo (opcional): si con su ancho no entra en ningún lado, antes de ir al centro (encima de lo
// iluminado) prueba más angosto, hasta ese ancho, al costado con más lugar (ej. el menú de pausa, que es ancho)
// Devuelve { left, top, lado, flecha } y, si se angostó, `ancho`: `lado` es dónde queda el cartelito respecto
// del hueco y `flecha`, a qué distancia del borde del cartelito va la flechita que apunta al hueco.
export function posicionCartelito({ hueco, pantalla, cartelito, anchoMinimo }) {
  if (!hueco) return centrado(pantalla, cartelito);
  const lado = LADOS.find((l) => entra(l, hueco, pantalla, cartelito));
  if (lado) return alLado(lado, hueco, pantalla, cartelito);

  const espacioAlCostado = Math.max(hueco.x, pantalla.ancho - (hueco.x + hueco.ancho)) - SEPARACION - MARGEN_BORDE;
  if (anchoMinimo && espacioAlCostado >= anchoMinimo) {
    const angosto = { ...cartelito, ancho: Math.min(cartelito.ancho, espacioAlCostado) };
    const ladoAngosto = ['derecha', 'izquierda'].find((l) => entra(l, hueco, pantalla, angosto));
    return { ...alLado(ladoAngosto, hueco, pantalla, angosto), ancho: angosto.ancho };
  }
  return centrado(pantalla, cartelito);
}

function alLado(lado, hueco, pantalla, cartelito) {
  const centroX = hueco.x + hueco.ancho / 2;
  const centroY = hueco.y + hueco.alto / 2;

  if (lado === 'abajo' || lado === 'arriba') {
    const left = limitar(centroX - cartelito.ancho / 2, MARGEN_BORDE, pantalla.ancho - cartelito.ancho - MARGEN_BORDE);
    const top = lado === 'abajo' ? hueco.y + hueco.alto + SEPARACION : hueco.y - SEPARACION - cartelito.alto;
    return { left, top, lado, flecha: limitar(centroX - left, MARGEN_FLECHA, cartelito.ancho - MARGEN_FLECHA) };
  }

  const top = limitar(centroY - cartelito.alto / 2, MARGEN_BORDE, pantalla.alto - cartelito.alto - MARGEN_BORDE);
  const left = lado === 'derecha' ? hueco.x + hueco.ancho + SEPARACION : hueco.x - SEPARACION - cartelito.ancho;
  return { left, top, lado, flecha: limitar(centroY - top, MARGEN_FLECHA, cartelito.alto - MARGEN_FLECHA) };
}

// Siempre en la misma columna, a la derecha de `borde` (ej. el borde del menú lateral, para que el cartelito no
// salte de un costado a otro entre opción y opción), y a la altura de lo iluminado: baja o sube con cada opción,
// sin salirse de la pantalla, y la flechita apunta al hueco. Sin hueco, centrado de alto y sin flecha.
export function posicionAlCostado({ hueco, pantalla, cartelito, borde }) {
  const left = limitar(borde + SEPARACION, MARGEN_BORDE, pantalla.ancho - cartelito.ancho - MARGEN_BORDE);
  const maximoTop = pantalla.alto - cartelito.alto - MARGEN_BORDE;
  if (!hueco) return { left, top: limitar((pantalla.alto - cartelito.alto) / 2, MARGEN_BORDE, maximoTop), lado: null, flecha: null };
  const centroY = hueco.y + hueco.alto / 2;
  const top = limitar(centroY - cartelito.alto / 2, MARGEN_BORDE, maximoTop);
  return { left, top, lado: 'derecha', flecha: limitar(centroY - top, MARGEN_FLECHA, cartelito.alto - MARGEN_FLECHA) };
}

// Corre cualquiera de estas cuentas (`calcular`: posicionCartelito, posicionAlCostado o posicionEnEsquina) adentro
// de la zona segura de la pantalla, para que el cartelito no quede debajo de la isla dinámica, el recorte de la
// cámara o la barrita de abajo. `zona`: cuánto ocupa cada borde que no es seguro ({ izq, der, arriba, abajo }).
export function enZonaSegura(calcular, { pantalla, hueco, borde, ...resto }, zona) {
  const { izq = 0, der = 0, arriba = 0, abajo = 0 } = zona ?? {};
  const posicion = calcular({
    ...resto,
    pantalla: { ancho: pantalla.ancho - izq - der, alto: pantalla.alto - arriba - abajo },
    hueco: hueco && { ...hueco, x: hueco.x - izq, y: hueco.y - arriba },
    borde: borde == null ? borde : borde - izq,
  });
  return { ...posicion, left: posicion.left + izq, top: posicion.top + arriba };
}

// Para los pasos sin oscuro (se mira la pantalla entera): el cartelito va abajo a la derecha, sin flecha
export function posicionEnEsquina({ pantalla, cartelito }) {
  return {
    left: Math.max(MARGEN_BORDE, pantalla.ancho - cartelito.ancho - MARGEN_BORDE),
    top: Math.max(MARGEN_BORDE, pantalla.alto - cartelito.alto - MARGEN_BORDE),
    lado: null,
    flecha: null,
  };
}
