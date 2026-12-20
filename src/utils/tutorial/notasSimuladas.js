// Archivo: src/utils/tutorial/notasSimuladas.js
// La clase de muestra del tutorial: las notas "se tocan solas". Dado el tiempo que lleva sonando la
// práctica (sin contar las pausas), dice qué nota se pide y si en ese momento está sonando bien.
// Al llegar a la última vuelve a empezar, así la muestra nunca se traba. Se prueba en notasSimuladas.test.js.

export const MS_POR_NOTA = 2200; // Lo que dura cada nota en la muestra
export const MS_SONANDO = 600; // El final de cada nota, cuando "suena bien" (se pinta de verde)

export function estadoSimulado(ms, total, { msPorNota = MS_POR_NOTA, msSonando = MS_SONANDO } = {}) {
  if (!total || total < 1) return { indice: 0, sonando: false };
  const transcurrido = Math.max(0, Number(ms) || 0);
  const indice = Math.floor(transcurrido / msPorNota) % total;
  const dentroDeLaNota = transcurrido % msPorNota;
  return { indice, sonando: dentroDeLaNota >= msPorNota - msSonando };
}
