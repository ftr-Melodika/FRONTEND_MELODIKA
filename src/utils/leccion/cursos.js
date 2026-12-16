// Archivo: src/utils/leccion/cursos.js
// Cuál es el curso en el que está el alumno.

// El primero desbloqueado que todavía no terminó, o null si no hay
export function cursoPendiente(cursos) {
  return cursos.find((c) => c.desbloqueado && !c.completado) || null;
}

// El que se destaca en la lista de cursos: el pendiente o, con todo terminado, el primero desbloqueado
export function cursoDestacado(cursos) {
  return cursoPendiente(cursos) || cursos.find((c) => c.desbloqueado) || null;
}
