// Archivo: src/utils/tutorial/recorrido.js
// El orden del tutorial según lo que eligió la persona, y cómo se avanza. Un recorrido es
// { variante, indice }: no guarda los pasos, se arman de nuevo con la variante. Se prueba en recorrido.test.js.
import { PASOS, TIPOS_PASO } from './pasos.js';

// conGuitarra: empieza tocando una cuerda. sinGuitarra: sin micrófono. repaso: visto de nuevo desde el menú.
export const VARIANTES = { CON_GUITARRA: 'conGuitarra', SIN_GUITARRA: 'sinGuitarra', REPASO: 'repaso' };

// Lo de Inicio, hasta abrir el menú
const RECORRIDO_INICIO = ['xp', 'racha', 'campana', 'seguirAprendiendo', 'avances', 'comunidad', 'menu'];
// En el orden en que aparecen en el menú
const RECORRIDO_MENU = ['menuPerfil', 'menuInicio', 'menuCursos', 'menuAvances', 'menuCanciones', 'menuAfinador', 'menuComunidad', 'menuSoporte'];
// Con guitarra se llega con «Seguir» a la primera clase y se termina adentro de ella, afinando
const RECORRIDO_CLASE_UNO = ['seguirTocar', 'claseUno', 'leccionConsigna', 'afinacionCuerdas', 'afinacionAguja'];
// Sin guitarra se pasa por la lista de cursos y se termina con una clase de muestra
const RECORRIDO_MUESTRA = ['verCursos', 'curso', 'clase', 'irMuestra', 'muestraEmpezar', 'muestraMastil', 'muestraVer', 'muestraPausa', 'muestraMenuPausa'];

const TEXTOS_FIN = {
  [VARIANTES.CON_GUITARRA]: {
    titulo: '¡A afinar!',
    texto: 'Cuando tengas las 6 cuerdas afinadas, terminás tu primera clase y sumás tus primeros XP.',
  },
  [VARIANTES.SIN_GUITARRA]: {
    titulo: '¡Listo, ya sabés moverte!',
    texto: 'Cuando tengas la guitarra a mano, empezá por la primera clase: «Afiná tu guitarra».',
  },
  [VARIANTES.REPASO]: {
    titulo: '¡Listo!',
    texto: 'Podés volver a ver este tutorial cuando quieras desde Soporte, en el menú.',
  },
};

export function pasosDe(variante) {
  const conGuitarra = variante === VARIANTES.CON_GUITARRA;
  const previos = conGuitarra ? ['cuerda'] : [];
  const clase = conGuitarra ? RECORRIDO_CLASE_UNO : RECORRIDO_MUESTRA;
  return [...previos, ...RECORRIDO_INICIO, ...RECORRIDO_MENU, ...clase, 'fin'].map((id) => PASOS[id]);
}

export function iniciarRecorrido(variante) {
  return { variante, indice: 0 };
}

// El paso que se está mostrando, o null si no hay recorrido
export function pasoActual(recorrido) {
  if (!recorrido) return null;
  return pasosDe(recorrido.variante)[recorrido.indice] ?? null;
}

// El recorrido con el paso siguiente, o null si ya se mostró el último
export function avanzarRecorrido(recorrido) {
  if (!recorrido) return null;
  const indice = recorrido.indice + 1;
  return indice < pasosDe(recorrido.variante).length ? { ...recorrido, indice } : null;
}

// Como avanzarRecorrido, pero porque lo que el paso iluminaba no apareció: además del paso actual se saltean los
// siguientes que son de las escenas a las que ese paso llevaba (`llevaA`), porque ya no se puede llegar a ellas
export function omitirPaso(recorrido) {
  if (!recorrido) return null;
  const pasos = pasosDe(recorrido.variante);
  const llevaA = pasos[recorrido.indice]?.llevaA ?? [];
  let indice = recorrido.indice + 1;
  while (indice < pasos.length && llevaA.includes(pasos[indice].escena)) indice += 1;
  return indice < pasos.length ? { ...recorrido, indice } : null;
}

// El recorrido saltando directo a la tarjeta final (ej. la clase terminó antes de que se lean los últimos
// cartelitos), o el mismo si no hay recorrido
export function irAlFinal(recorrido) {
  if (!recorrido) return recorrido;
  const indice = pasosDe(recorrido.variante).findIndex((p) => p.tipo === TIPOS_PASO.FIN);
  return indice >= 0 ? { ...recorrido, indice } : recorrido;
}

// Si tocar ese objetivo hace avanzar el paso actual (solo en los pasos que esperan un toque)
export function tocaAvanzar(paso, objetivoId) {
  return !!paso && paso.tipo === TIPOS_PASO.CARTELITO && paso.esperaToque && paso.objetivo === objetivoId;
}

// "Paso 2 de 6": se cuentan solo los cartelitos (la cuerda y la tarjeta final no)
export function numeroDePaso(recorrido) {
  if (!recorrido) return null;
  const pasos = pasosDe(recorrido.variante);
  const esCartelito = (p) => p.tipo === TIPOS_PASO.CARTELITO;
  if (!esCartelito(pasos[recorrido.indice] ?? {})) return null;
  return {
    actual: pasos.slice(0, recorrido.indice + 1).filter(esCartelito).length,
    total: pasos.filter(esCartelito).length,
  };
}

export function textoFinal(variante) {
  return TEXTOS_FIN[variante] ?? TEXTOS_FIN[VARIANTES.REPASO];
}
