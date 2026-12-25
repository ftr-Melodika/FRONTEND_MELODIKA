// Ejecutar con: npm test
import test from 'node:test';
import assert from 'node:assert';
import { compararAfinacion, obtenerAfinacion, obtenerCancion, obtenerQuiz, siguienteCuerda } from '../../../src/utils/leccion/actividades.js';

test('obtenerCancion lee la canción y la fase, y rechaza lo inválido', () => {
  assert.deepStrictEqual(obtenerCancion({ practica: { tipo: 'cancion', cancionId: 'horse-with-no-name', fase: 'tocar' } }), { cancionId: 'horse-with-no-name', fase: 'tocar' });
  assert.deepStrictEqual(obtenerCancion({ practica: { tipo: 'cancion', cancionId: 'flaca', fase: 'aprender' } }), { cancionId: 'flaca', fase: 'aprender' });
  assert.strictEqual(obtenerCancion({ practica: { tipo: 'cancion', cancionId: 3, fase: 'tocar' } }), null);
  assert.strictEqual(obtenerCancion({ practica: { tipo: 'cancion', cancionId: ' ', fase: 'tocar' } }), null);
  assert.strictEqual(obtenerCancion({ practica: { tipo: 'cancion', cancionId: 'flaca', fase: 'otra' } }), null);
  assert.strictEqual(obtenerCancion({ practica: { tipo: 'cancion', fase: 'tocar' } }), null);
  assert.strictEqual(obtenerCancion({ practica: { tipo: 'quiz', cancionId: 3, fase: 'tocar' } }), null);
  assert.strictEqual(obtenerCancion({}), null);
});

const preguntaValida = {
  pregunta: '¿Cómo se llama la parte marcada?',
  marcador: { x: 0.07, y: 0.5, ancho: 0.12, alto: 0.33 },
  opciones: ['Clavijero', 'Puente', 'Boca', 'Traste'],
  correcta: 0,
  explicacion: 'En el clavijero están las clavijas.',
};

test('obtenerQuiz lee las preguntas y descarta las inválidas', () => {
  const quiz = obtenerQuiz({
    practica: {
      tipo: 'quiz',
      nombre: 'Partes de la guitarra',
      imagen: 'guitarra-acustica',
      preguntas: [
        preguntaValida,
        { ...preguntaValida, marcador: { x: 0.5, y: 0.5 }, explicacion: undefined },
        { ...preguntaValida, correcta: 4 }, // Fuera de rango
        { ...preguntaValida, opciones: ['Sola'] }, // Una sola opción
        { ...preguntaValida, opciones: ['A', ''] }, // Opción vacía
        { ...preguntaValida, pregunta: '' },
        { ...preguntaValida, marcador: { x: 2, y: 0.5 } }, // Marcador inválido: la pregunta sigue, sin marcador
        null,
      ],
    },
  });
  assert.strictEqual(quiz.nombre, 'Partes de la guitarra');
  assert.strictEqual(quiz.imagen, 'guitarra-acustica');
  assert.strictEqual(quiz.preguntas.length, 3);
  assert.deepStrictEqual(quiz.preguntas[0].marcador, { x: 0.07, y: 0.5, ancho: 0.12, alto: 0.33 });
  assert.deepStrictEqual(quiz.preguntas[1].marcador, { x: 0.5, y: 0.5 });
  assert.strictEqual(quiz.preguntas[1].explicacion, null);
  assert.strictEqual(quiz.preguntas[2].marcador, null);
});

test('obtenerQuiz devuelve null sin preguntas válidas o con otro tipo', () => {
  assert.strictEqual(obtenerQuiz({ practica: { tipo: 'quiz', preguntas: [] } }), null);
  assert.strictEqual(obtenerQuiz({ practica: { tipo: 'quiz', preguntas: [{ pregunta: 'x' }] } }), null);
  assert.strictEqual(obtenerQuiz({ practica: { tipo: 'secuencia', pasos: [] } }), null);
  assert.strictEqual(obtenerQuiz({}), null);
});

test('obtenerAfinacion completa notas y frecuencias de la afinación estándar', () => {
  const afinacion = obtenerAfinacion({
    practica: { tipo: 'afinacion', toleranciaCents: 8, cuerdas: [{ cuerda: 6, nota: 'Mi', frecuencia: 82.41 }, { cuerda: 5 }, { cuerda: '4' }] },
  });
  assert.strictEqual(afinacion.toleranciaCents, 8);
  assert.strictEqual(afinacion.msEstable, 1000);
  assert.deepStrictEqual(afinacion.cuerdas.map((c) => [c.cuerda, c.nota, Math.round(c.frecuencia * 10) / 10]), [[6, 'Mi', 82.4], [5, 'La', 110], [4, 'Re', 146.8]]);
});

test('obtenerAfinacion rechaza cuerdas inválidas o repetidas y usa valores por defecto', () => {
  assert.strictEqual(obtenerAfinacion({ practica: { tipo: 'afinacion', cuerdas: [{ cuerda: 7 }] } }), null);
  assert.strictEqual(obtenerAfinacion({ practica: { tipo: 'afinacion', cuerdas: [{ cuerda: 1 }, { cuerda: 1 }] } }), null);
  assert.strictEqual(obtenerAfinacion({ practica: { tipo: 'afinacion', cuerdas: [] } }), null);
  const conRaros = obtenerAfinacion({ practica: { tipo: 'afinacion', toleranciaCents: 500, msEstable: 5, cuerdas: [{ cuerda: 1, frecuencia: -3 }] } });
  assert.strictEqual(conRaros.toleranciaCents, 5);
  assert.strictEqual(conRaros.msEstable, 1000);
  assert.strictEqual(Math.round(conRaros.cuerdas[0].frecuencia), 330);
});

test('compararAfinacion tolera una octava e indica hacia dónde corregir', () => {
  assert.deepStrictEqual(compararAfinacion(110, 110), { cents: 0, estado: 'afinada' });
  assert.strictEqual(compararAfinacion(220, 110).estado, 'afinada'); // Armónico: otra octava
  assert.strictEqual(compararAfinacion(82.41, 329.63), null); // La 6ta al afinar la 1ra
  assert.strictEqual(compararAfinacion(329.63, 82.41), null); // La 1ra al afinar la 6ta
  assert.strictEqual(compararAfinacion(110 * 2 ** (-20 / 1200), 110).estado, 'baja');
  assert.strictEqual(compararAfinacion(110 * 2 ** (20 / 1200), 110).estado, 'alta');
  assert.strictEqual(compararAfinacion(110 * 2 ** (7 / 1200), 110, 8).estado, 'afinada');
});

test('siguienteCuerda sigue el orden, da la vuelta y termina', () => {
  const orden = [6, 5, 4, 3, 2, 1];
  assert.strictEqual(siguienteCuerda(orden, 6, [6]), 5);
  assert.strictEqual(siguienteCuerda(orden, 2, [6, 5, 4, 3, 2]), 1);
  assert.strictEqual(siguienteCuerda(orden, 3, [3, 2, 1]), 6); // Elegida a mano: vuelve a las que faltan
  assert.strictEqual(siguienteCuerda(orden, 1, orden), null);
});

test('obtenerQuiz lee la imagen y el recorte de cada pregunta', () => {
  const quiz = obtenerQuiz({
    practica: {
      tipo: 'quiz',
      preguntas: [
        { ...preguntaValida, imagen: 'guitarra-acustica', recorte: { x: 0.07, y: 0.5, ancho: 0.14, alto: 0.5 } },
        { ...preguntaValida, recorte: { x: 0.5, y: 0.5 } }, // Sin tamaño no es un recorte
        { ...preguntaValida, imagen: '', recorte: { x: 0.5, y: 0.5, ancho: 0, alto: 0.3 } },
      ],
    },
  });
  assert.strictEqual(quiz.preguntas[0].imagen, 'guitarra-acustica');
  assert.deepStrictEqual(quiz.preguntas[0].recorte, { x: 0.07, y: 0.5, ancho: 0.14, alto: 0.5 });
  assert.strictEqual(quiz.preguntas[1].imagen, null);
  assert.strictEqual(quiz.preguntas[1].recorte, null);
  assert.strictEqual(quiz.preguntas[2].imagen, null);
  assert.strictEqual(quiz.preguntas[2].recorte, null);
});

test('obtenerCancion: bpm y escalón opcionales, solo en la fase tocar', () => {
  const base = { tipo: 'cancion', cancionId: 'sera', fase: 'tocar' };
  assert.deepStrictEqual(obtenerCancion({ practica: { ...base, bpm: 96, escalon: 0.75 } }), { cancionId: 'sera', fase: 'tocar', bpm: 96, escalon: 0.75 });
  assert.deepStrictEqual(obtenerCancion({ practica: { ...base, bpm: 999, escalon: 1 } }), { cancionId: 'sera', fase: 'tocar' });
  assert.deepStrictEqual(obtenerCancion({ practica: { ...base, fase: 'aprender', bpm: 96 } }), { cancionId: 'sera', fase: 'aprender' });
  // El rasgueo propio de la clase, si es válido
  assert.strictEqual(obtenerCancion({ practica: { ...base, rasgueo: 'D-DU-UD-' } }).rasgueo, 'D-DU-UD-');
  assert.strictEqual(obtenerCancion({ practica: { ...base, rasgueo: 'cualquiera' } }).rasgueo, undefined);
});

test('obtenerCancion: vueltas solo al tocar y si son válidas', () => {
  const clase = (extra) => ({ practica: { tipo: 'cancion', cancionId: 'sera', fase: 'tocar', ...extra } });
  assert.strictEqual(obtenerCancion(clase({ vueltas: 4 })).vueltas, 4);
  assert.strictEqual(obtenerCancion(clase({ vueltas: 0 })).vueltas, undefined);
  assert.strictEqual(obtenerCancion(clase({ vueltas: 4, fase: 'aprender' })).vueltas, undefined);
});
