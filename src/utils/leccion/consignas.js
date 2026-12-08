// Archivo: src/utils/leccion/consignas.js
// Dos formatos de práctica que arman varias cosas a partir de una sola clase. Es lógica pura: se prueba en consignas.test.js.
//
// 1) practica.tipo = 'consignas': varias prácticas seguidas dentro de la misma clase.
//    { tipo: 'consignas', consignas: [ { …una práctica normal…, instruccion: 'texto propio' }, … ] }
//
// 2) practica.tipo = 'notasAlAzar': la app arma las notas cada vez que se entra a la clase.
//    { tipo: 'notasAlAzar', cantidad: 8, cuerdas: [1..6], trastes: [1..4], dedo: 1, vecesPorTraste: 2 }
//    Con `dedoPorTraste: true` el dedo es el mismo número que el traste (1 en el 1, 2 en el 2…).
//    El traste 0 es la cuerda al aire (sin dedo). Con `vecesPorCuerda` (en lugar de elegir la cuerda
//    al azar) cada cuerda sale esa cantidad de veces y nunca la misma dos veces seguidas.
import { azarPorDefecto, mezclar } from '../azar.js';

const CUERDAS_VALIDAS = [1, 2, 3, 4, 5, 6];
const CANTIDAD_MAXIMA = 40;

const esObjeto = (valor) => !!valor && typeof valor === 'object' && !Array.isArray(valor);

// Las consignas de una clase como lecciones sueltas: cada una conserva todo lo de la clase
// pero con su propia `practica` y su `instruccion` (texto de la barra lateral, o null).
// Una consigna inválida se descarta y no se admiten consignas dentro de consignas.
// Devuelve null si la clase no es de tipo 'consignas' o no quedó ninguna válida.
const esPasoNota = (paso) => paso?.tipo === 'nota' && Array.isArray(paso.posiciones) && paso.posiciones.length === 1;
const primerPasoAcorde = (practica) =>
  practica?.tipo === 'secuencia' && Array.isArray(practica.pasos)
    ? practica.pasos.find((paso) => paso?.tipo === 'acorde' && Array.isArray(paso.posiciones))
    : null;
const tocaEnElAcorde = (paso, acorde) => acorde.posiciones.some(
  (a) => Number(a.cuerda) === Number(paso.posiciones[0].cuerda) && Number(a.traste) === Number(paso.posiciones[0].traste),
);

// En las clases de acordes, la primera consigna toca el acorde cuerda por cuerda (puras notas sueltas)
// y el acorde entero recién viene en una consigna posterior. A cada nota se le agrega la forma de ese
// acorde (`formaAcorde` y `nombreAcorde`) para que el mástil la muestre completa desde el principio.
// Solo si todas las notas de la consigna pertenecen al acorde.
export function conFormaDelAcorde(practicas) {
  return practicas.map((practica, i) => {
    const pasos = practica?.tipo === 'secuencia' ? practica.pasos : null;
    if (!Array.isArray(pasos) || pasos.length === 0 || !pasos.every(esPasoNota)) return practica;
    const acorde = practicas.slice(i + 1).map(primerPasoAcorde).find((a) => a && pasos.every((paso) => tocaEnElAcorde(paso, a)));
    if (!acorde) return practica;
    return { ...practica, pasos: pasos.map((paso) => ({ ...paso, formaAcorde: acorde.posiciones, nombreAcorde: acorde.nombre })) };
  });
}

export function obtenerConsignas(leccion) {
  const practica = leccion?.practica;
  if (practica?.tipo !== 'consignas' || !Array.isArray(practica.consignas)) return null;
  const consignas = conFormaDelAcorde(practica.consignas.filter((c) => esObjeto(c) && typeof c.tipo === 'string' && c.tipo !== 'consignas'))
    .map((c) => {
      const { instruccion, ...resto } = c;
      const texto = typeof instruccion === 'string' ? instruccion.trim() : '';
      return { ...leccion, practica: resto, instruccion: texto || null };
    });
  return consignas.length > 0 ? consignas : null;
}

// Una clase de cambios con `practica.acordeSegunAprobado` (ej. 'Fa') usa la forma de ese acorde más
// avanzada que el alumno aprobó: la `formaAprendida` de la clase completada (no salteada) de mayor
// orden entre `lecciones` (las del curso, ya pasadas por mapearLeccion). Cambia las posiciones de
// los pasos de acorde con ese nombre. Si no aprobó ninguna, queda la que trae la clase.
const formaAprobada = (leccion, nombre) => {
  const forma = leccion?.practica?.formaAprendida;
  return leccion?.estado === 'completada' && !leccion.omitida && forma?.acorde === nombre && Array.isArray(forma.posiciones) && forma.posiciones.length > 0;
};

// La clase aprobada de mayor orden que enseña una forma de `nombre` (sin contar `excluirId`), o null
function ultimaFormaAprobada(nombre, lecciones, excluirId) {
  if (!Array.isArray(lecciones)) return null;
  return lecciones
    .filter((l) => l?.id !== excluirId && formaAprobada(l, nombre))
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
    .pop() ?? null;
}

// En una clase con `practica.noMeSale` ("No me sale" la saltea): ¿ya se aprobó otra forma de ese
// acorde antes? Así el cierre puede decir que se sigue con la que ya sale.
export function hayFormaPrevia(leccion, lecciones = []) {
  const nombre = leccion?.practica?.formaAprendida?.acorde;
  const previa = typeof nombre === 'string' ? ultimaFormaAprobada(nombre, lecciones, leccion.id) : null;
  return !!previa && (previa.orden ?? 0) < (leccion.orden ?? 0);
}

// "No me sale": a qué clase se va y cuáles hay que marcar como salteadas para que el backend la abra.
// El destino es la primera clase posterior del curso que practica cambios con ese acorde
// (`acordeSegunAprobado`). `aSaltear` son las que faltan completar desde la actual hasta antes del
// destino, en orden. Devuelve null si el curso no tiene esa clase.
export function destinoNoMeSale(leccion, lecciones = []) {
  const acorde = leccion?.practica?.formaAprendida?.acorde;
  if (typeof acorde !== 'string' || !Array.isArray(lecciones)) return null;
  const enOrden = [...lecciones].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
  const desde = enOrden.findIndex((l) => l.id === leccion.id);
  if (desde < 0) return null;
  const hasta = enOrden.findIndex((l, i) => i > desde && l.practica?.acordeSegunAprobado === acorde);
  if (hasta < 0) return null;
  return { destino: enOrden[hasta], acorde, aSaltear: enOrden.slice(desde, hasta).filter((l) => l.estado !== 'completada') };
}

export function conFormaAprobada(leccion, lecciones = []) {
  const nombre = leccion?.practica?.acordeSegunAprobado;
  if (typeof nombre !== 'string' || !nombre.trim()) return leccion;
  const elegida = ultimaFormaAprobada(nombre, lecciones, leccion.id);
  if (!elegida) return leccion;
  const posiciones = elegida.practica.formaAprendida.posiciones;
  const conForma = (practica) => (practica?.tipo === 'secuencia' && Array.isArray(practica.pasos)
    ? { ...practica, pasos: practica.pasos.map((paso) => (paso?.tipo === 'acorde' && paso.nombre === nombre ? { ...paso, posiciones } : paso)) }
    : practica);
  const practica = leccion.practica.tipo === 'consignas' && Array.isArray(leccion.practica.consignas)
    ? { ...leccion.practica, consignas: leccion.practica.consignas.map(conForma) }
    : conForma(leccion.practica);
  return { ...leccion, practica };
}

// Lista de enteros únicos dentro de [minimo, maximo], o null si no queda ninguno
function enteros(valor, minimo, maximo) {
  if (!Array.isArray(valor)) return null;
  const lista = [...new Set(valor.map(Number).filter((n) => Number.isInteger(n) && n >= minimo && n <= maximo))];
  return lista.length > 0 ? lista : null;
}

// Los trastes a tocar: cada traste `vecesPorTraste` veces (1 si no se indica) y, si falta para
// llegar a `cantidad`, se vuelve a empezar la lista. Sobrante se descarta.
function trastesAlAzar(trastes, cantidad, vecesPorTraste, azar) {
  const veces = Number.isInteger(vecesPorTraste) && vecesPorTraste > 0 ? vecesPorTraste : 1;
  const base = trastes.flatMap((traste) => Array(veces).fill(traste));
  const lista = Array.from({ length: cantidad }, (_, i) => base[i % base.length]);
  return mezclar(lista, azar);
}

// Las cuerdas a tocar cuando se reparten parejo: cada una `veces` veces (y se vuelve a empezar si falta
// para llegar a `cantidad`), en orden al azar y sin repetir la misma seguida.
function cuerdasRepartidas(cuerdas, cantidad, veces, azar) {
  const base = cuerdas.flatMap((cuerda) => Array(veces).fill(cuerda));
  const faltan = new Map();
  for (let i = 0; i < cantidad; i++) faltan.set(base[i % base.length], (faltan.get(base[i % base.length]) || 0) + 1);

  const orden = [];
  for (let quedan = cantidad; quedan > 0; quedan--) {
    const anterior = orden[orden.length - 1];
    const disponibles = [...faltan.keys()].filter((c) => faltan.get(c) > 0 && c !== anterior);
    // Si una cuerda ocupa la mitad de lo que queda, hay que ponerla ya: si no, después quedaría repetida
    const urgentes = disponibles.filter((c) => faltan.get(c) * 2 > quedan);
    const candidatas = urgentes.length > 0 ? urgentes : disponibles.length > 0 ? disponibles : [anterior];
    const cuerda = candidatas[azar(candidatas.length)];
    faltan.set(cuerda, faltan.get(cuerda) - 1);
    orden.push(cuerda);
  }
  return orden;
}

// Arma la práctica de tipo 'secuencia' (notas sueltas) a partir de una de 'notasAlAzar'.
// Una nota nunca repite la posición (cuerda + traste) de la anterior.
// Devuelve null si el formato es inválido (sin cuerdas, sin trastes o cantidad fuera de rango).
export function armarNotasAlAzar(practica, azar = azarPorDefecto) {
  if (practica?.tipo !== 'notasAlAzar') return null;
  const cuerdas = enteros(practica.cuerdas, 1, CUERDAS_VALIDAS.length);
  const trastes = enteros(practica.trastes, 0, 24);
  const cantidad = Number(practica.cantidad);
  if (!cuerdas || !trastes || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > CANTIDAD_MAXIMA) return null;

  const dedoFijo = Number.isInteger(practica.dedo) ? practica.dedo : null;
  const veces = Number.isInteger(practica.vecesPorCuerda) && practica.vecesPorCuerda > 0 ? practica.vecesPorCuerda : null;
  const repartidas = veces ? cuerdasRepartidas(cuerdas, cantidad, veces, azar) : null;
  const pasos = [];
  let anterior = null;
  trastesAlAzar(trastes, cantidad, practica.vecesPorTraste, azar).forEach((traste, i) => {
    let cuerda = repartidas?.[i];
    if (!repartidas) {
      const posibles = cuerdas.filter((c) => !(anterior && anterior.cuerda === c && anterior.traste === traste));
      const candidatas = posibles.length > 0 ? posibles : cuerdas;
      cuerda = candidatas[azar(candidatas.length)];
    }
    // Al aire (traste 0) no se pisa con ningún dedo
    const dedo = traste === 0 ? null : practica.dedoPorTraste ? traste : dedoFijo;
    anterior = { cuerda, traste };
    pasos.push({ tipo: 'nota', posiciones: [dedo ? { cuerda, traste, dedo } : { cuerda, traste }] });
  });
  return { tipo: 'secuencia', nombre: practica.nombre || 'Notas al azar', pasos };
}

// La clase con sus notas al azar ya armadas (una secuencia común). Si no es de ese tipo, o es
// inválida, devuelve la misma clase.
export function resolverNotasAlAzar(leccion, azar = azarPorDefecto) {
  const armada = armarNotasAlAzar(leccion?.practica, azar);
  return armada ? { ...leccion, practica: armada } : leccion;
}
