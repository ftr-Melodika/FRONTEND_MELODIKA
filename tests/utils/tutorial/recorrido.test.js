import { test } from 'node:test';
import assert from 'node:assert';
import {
  VARIANTES, pasosDe, iniciarRecorrido, pasoActual, avanzarRecorrido, omitirPaso, tocaAvanzar, numeroDePaso, textoFinal, irAlFinal,
} from '../../../src/utils/tutorial/recorrido.js';
import { PASOS, ESCENAS } from '../../../src/utils/tutorial/pasos.js';

const ids = (variante) => pasosDe(variante).map((p) => p.id);

test('recorrido: con guitarra empieza tocando una cuerda; sin guitarra y en el repaso, no', () => {
  assert.strictEqual(ids(VARIANTES.CON_GUITARRA)[0], 'cuerda');
  assert.ok(!ids(VARIANTES.SIN_GUITARRA).includes('cuerda'));
  assert.ok(!ids(VARIANTES.REPASO).includes('cuerda'));
});

test('recorrido: todos terminan con la tarjeta final y arrancan por lo de Inicio', () => {
  for (const variante of Object.values(VARIANTES)) {
    const lista = ids(variante);
    assert.strictEqual(lista.at(-1), 'fin');
    const primerPaso = pasosDe(variante).find((p) => p.id !== 'cuerda');
    assert.strictEqual(primerPaso.escena, ESCENAS.INICIO, variante);
    assert.deepStrictEqual(lista.slice(lista.indexOf('xp'), lista.indexOf('menu') + 1),
      ['xp', 'racha', 'campana', 'seguirAprendiendo', 'avances', 'comunidad', 'menu'], variante);
  }
});

test('recorrido: sin guitarra y en el repaso, de Inicio se pasa a la lista de cursos y de ahí a sus clases', () => {
  for (const variante of [VARIANTES.SIN_GUITARRA, VARIANTES.REPASO]) {
    const lista = ids(variante);
    assert.deepStrictEqual(lista.slice(lista.indexOf('verCursos'), lista.indexOf('irMuestra')), ['verCursos', 'curso', 'clase'], variante);
    assert.ok(lista.indexOf('menuSoporte') < lista.indexOf('verCursos'), variante);
  }
  assert.ok(!ids(VARIANTES.CON_GUITARRA).includes('curso')); // Con guitarra se llega al mapa con «Seguir»
});

test('recorrido: avanza paso por paso y termina en null después del último', () => {
  let recorrido = iniciarRecorrido(VARIANTES.SIN_GUITARRA);
  const vistos = [];
  while (recorrido) {
    vistos.push(pasoActual(recorrido).id);
    recorrido = avanzarRecorrido(recorrido);
  }
  assert.deepStrictEqual(vistos, ids(VARIANTES.SIN_GUITARRA));
  assert.strictEqual(pasoActual(null), null);
  assert.strictEqual(avanzarRecorrido(null), null);
});

test('tocaAvanzar: solo el objetivo del paso, y solo si el paso espera un toque', () => {
  assert.strictEqual(tocaAvanzar(PASOS.curso, 'cursoActual'), true);
  assert.strictEqual(tocaAvanzar(PASOS.curso, 'botonMenu'), false);
  assert.strictEqual(tocaAvanzar(PASOS.verCursos, 'botonVerCursos'), true);
  assert.strictEqual(tocaAvanzar(PASOS.xp, 'xp'), false); // Se avanza con "Siguiente"
  assert.strictEqual(tocaAvanzar(null, 'cursoActual'), false);
});

test('numeroDePaso: cuenta solo los cartelitos', () => {
  const conGuitarra = iniciarRecorrido(VARIANTES.CON_GUITARRA);
  assert.strictEqual(numeroDePaso(conGuitarra), null); // La cuerda no es un cartelito
  const primerCartelito = avanzarRecorrido(conGuitarra);
  const total = (variante) => pasosDe(variante).filter((p) => p.tipo === 'cartelito').length;
  assert.deepStrictEqual(numeroDePaso(primerCartelito), { actual: 1, total: total(VARIANTES.CON_GUITARRA) });
  assert.deepStrictEqual(numeroDePaso(iniciarRecorrido(VARIANTES.SIN_GUITARRA)), { actual: 1, total: total(VARIANTES.SIN_GUITARRA) });
  assert.strictEqual(numeroDePaso(null), null);
});

test('textoFinal: cada variante tiene el suyo, y una desconocida usa el del repaso', () => {
  for (const variante of Object.values(VARIANTES)) {
    const { titulo, texto } = textoFinal(variante);
    assert.ok(titulo && texto, variante);
  }
  assert.match(textoFinal(VARIANTES.SIN_GUITARRA).texto, /Afiná tu guitarra/);
  assert.deepStrictEqual(textoFinal('otra'), textoFinal(VARIANTES.REPASO));
});

test('omitirPaso: saltea el paso y lo que dependía de él (las pantallas a las que llevaba)', () => {
  // Con guitarra: sin «Seguir» no hay clase a la que entrar: se saltea todo hasta la tarjeta final
  const conGuitarra = { variante: VARIANTES.CON_GUITARRA, indice: ids(VARIANTES.CON_GUITARRA).indexOf('seguirTocar') };
  assert.strictEqual(pasoActual(omitirPaso(conGuitarra)).id, 'fin');
  // Sin guitarra: sin «Ver cursos» se saltean los de Cursos y se sigue con la invitación a la clase de muestra
  const sinGuitarra = { variante: VARIANTES.SIN_GUITARRA, indice: ids(VARIANTES.SIN_GUITARRA).indexOf('verCursos') };
  assert.strictEqual(pasoActual(omitirPaso(sinGuitarra)).id, 'irMuestra');
  // Un paso común (sin `llevaA`) se saltea como avanzar
  const aplicacion = { variante: VARIANTES.SIN_GUITARRA, indice: ids(VARIANTES.SIN_GUITARRA).indexOf('seguirAprendiendo') };
  assert.deepStrictEqual(omitirPaso(aplicacion), avanzarRecorrido(aplicacion));
  assert.strictEqual(omitirPaso(null), null);
});

test('recorrido: después de abrir el menú vienen sus cartelitos, en el orden del menú, y terminan en Soporte', () => {
  for (const variante of Object.values(VARIANTES)) {
    const pasos = pasosDe(variante);
    const iMenu = pasos.findIndex((p) => p.id === 'menu');
    const delMenu = pasos.filter((p) => p.escena === ESCENAS.MENU).map((p) => p.id);
    assert.deepStrictEqual(pasos.slice(iMenu + 1, iMenu + 1 + delMenu.length).map((p) => p.id), delMenu, variante);
    assert.deepStrictEqual(delMenu, ['menuPerfil', 'menuInicio', 'menuCursos', 'menuAvances', 'menuCanciones', 'menuAfinador', 'menuComunidad', 'menuSoporte']);
  }
});

test('recorrido: el repaso desde Soporte no pregunta por la guitarra y recorre lo mismo que sin guitarra', () => {
  assert.deepStrictEqual(ids(VARIANTES.REPASO), ids(VARIANTES.SIN_GUITARRA));
});

test('recorrido: con guitarra, después del menú se entra a la primera clase y se termina afinando', () => {
  const lista = ids(VARIANTES.CON_GUITARRA);
  const clase = ['seguirTocar', 'claseUno', 'leccionConsigna', 'afinacionCuerdas', 'afinacionAguja'];
  assert.deepStrictEqual(lista.slice(-1 - clase.length, -1), clase);
  assert.ok(lista.indexOf('menuSoporte') < lista.indexOf('seguirTocar'));
  for (const variante of [VARIANTES.SIN_GUITARRA, VARIANTES.REPASO]) {
    assert.ok(!ids(variante).some((id) => clase.includes(id)), variante);
  }
  // Para entrar a la clase hay que tocarla
  assert.strictEqual(tocaAvanzar(PASOS.claseUno, 'claseActual'), true);
  assert.strictEqual(tocaAvanzar(PASOS.clase, 'claseActual'), false);
  assert.strictEqual(tocaAvanzar(PASOS.seguirTocar, 'botonSeguir'), true); // Se llega con «Seguir» de Inicio
});

test('recorrido: la teoría de la clase se explica con la barra lateral y la afinación en la práctica', () => {
  assert.strictEqual(PASOS.leccionConsigna.escena, ESCENAS.LECCION);
  assert.strictEqual(PASOS.afinacionCuerdas.escena, ESCENAS.PRACTICA);
  assert.strictEqual(PASOS.afinacionAguja.escena, ESCENAS.PRACTICA);
});

test('recorrido: sin guitarra y en el repaso se termina con la clase de muestra, sin la clase de verdad', () => {
  const muestra = ['verCursos', 'curso', 'clase', 'irMuestra', 'muestraEmpezar', 'muestraMastil', 'muestraVer', 'muestraPausa', 'muestraMenuPausa'];
  for (const variante of [VARIANTES.SIN_GUITARRA, VARIANTES.REPASO]) {
    const lista = ids(variante);
    assert.deepStrictEqual(lista.slice(-1 - muestra.length, -1), muestra, variante);
    assert.ok(!lista.includes('claseUno'), variante);
  }
  assert.ok(!ids(VARIANTES.CON_GUITARRA).some((id) => muestra.includes(id)));
  // Empezar y pausar se hacen tocando lo de verdad
  assert.strictEqual(tocaAvanzar(PASOS.muestraEmpezar, 'empezarPractica'), true);
  assert.strictEqual(tocaAvanzar(PASOS.muestraPausa, 'zonaMuestra'), true);
  assert.strictEqual(tocaAvanzar(PASOS.muestraMastil, 'mastilMuestra'), false);
});

test('irAlFinal: desde un paso de la clase salta directo a la tarjeta final', () => {
  const pasos = pasosDe(VARIANTES.CON_GUITARRA);
  const enLaAguja = { variante: VARIANTES.CON_GUITARRA, indice: pasos.findIndex((p) => p.id === 'afinacionCuerdas') };
  assert.strictEqual(pasoActual(irAlFinal(enLaAguja)).id, 'fin');
});

test('irAlFinal: sin recorrido no hace nada', () => {
  assert.strictEqual(irAlFinal(null), null);
});
