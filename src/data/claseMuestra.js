// Archivo: src/data/claseMuestra.js
// La clase de muestra del tutorial de bienvenida (para quien no tiene la guitarra a mano): una copia fija
// de la primera consigna de "Las 6 cuerdas", así no depende del backend ni del curso en que esté la persona.
// Las cuerdas al aire, de la 6 (la más gruesa) a la 1.
export const CLASE_MUESTRA = {
  titulo: 'Las 6 cuerdas',
  instruccion: 'Clase de muestra: las notas suenan solas y no se guarda nada. Tocá cada cuerda al aire, de la 6 a la 1.',
  notas: [
    { cuerda: 6, nombre: 'Mi' },
    { cuerda: 5, nombre: 'La' },
    { cuerda: 4, nombre: 'Re' },
    { cuerda: 3, nombre: 'Sol' },
    { cuerda: 2, nombre: 'Si' },
    { cuerda: 1, nombre: 'Mi' },
  ],
};
