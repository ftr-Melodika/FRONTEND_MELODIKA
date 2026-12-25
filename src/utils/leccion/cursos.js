// Archivo: src/utils/leccion/cursos.js
// Cuál es el curso en el que está el alumno, y qué clase pendiente recordarle.
// Es lógica pura: se prueba en cursos.test.js.

// Por qué quedó pendiente una clase salteada: 'noMeSalio' (cejilla que no salió); si no, el backend usa 'salteada'
export const MOTIVO_NO_ME_SALIO = 'noMeSalio';

// ¿Ya pasó por todas las clases del curso? Un curso con clases salteadas está `aprobado` (abre el
// siguiente) aunque no `completado` (le quedan pendientes). Un backend viejo no manda `aprobado`.
export const cursoAprobado = (curso) => (typeof curso?.aprobado === 'boolean' ? curso.aprobado : !!curso?.completado);

// Cuántas clases hizo de cuántas, o null si la lista de cursos no trae el avance (entonces no se muestra la barra)
export function avanceDelCurso(curso) {
  const total = Number(curso?.totalLecciones);
  const hechas = Number(curso?.leccionesCompletadas);
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(hechas)) return null;
  return { total, hechas, porcentaje: Math.round((Math.min(hechas, total) / total) * 100) };
}

// ¿Está aprobado pero con clases pendientes?
export const tienePendientes = (curso) => cursoAprobado(curso) && Number(curso?.pendientes) > 0;

// El curso de justo antes, si quedó con clases pendientes (para sugerir terminarlo al pasar al siguiente)
export function cursoAnteriorConPendientes(cursos, cursoId) {
  const anterior = cursos[cursos.findIndex((c) => c.id === cursoId) - 1];
  return anterior && tienePendientes(anterior) ? anterior : null;
}

// El primero desbloqueado que todavía no aprobó, o null si no hay. Un curso con pendientes no es el
// actual: el alumno ya pasó al siguiente (las pendientes se recuerdan aparte, ver pendienteParaAvisar).
export function cursoPendiente(cursos) {
  return cursos.find((c) => c.desbloqueado && !cursoAprobado(c)) || null;
}

// El que se destaca en la lista de cursos: el pendiente o, con todo terminado, el primero desbloqueado
export function cursoDestacado(cursos) {
  return cursoPendiente(cursos) || cursos.find((c) => c.desbloqueado) || null;
}

// La clase pendiente que toca recordar en Inicio: la más vieja con `avisar` (el backend las manda
// ordenadas de la más vieja a la más nueva), o null.
export function pendienteParaAvisar(pendientes) {
  if (!Array.isArray(pendientes)) return null;
  return pendientes.find((p) => p?.avisar === true && p.leccionId && p.cursoId) || null;
}

// La pregunta del cartelito: una cejilla que no salió se vuelve a probar; una clase salteada se retoma
export function preguntaDePendiente(pendiente) {
  if (!pendiente?.titulo) return null;
  return pendiente.motivo === MOTIVO_NO_ME_SALIO
    ? `¿Probamos «${pendiente.titulo}» de nuevo?`
    : `¿Seguimos con «${pendiente.titulo}»?`;
}
