// Archivo: src/services/aprender/leccionesService.js
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { pedir, modificar } from '../../api/pedir';
import { invalidar } from '../../api/queryClient';
import { esLeccionYaCompletada } from '../../utils/codigosError';
import { cursoPendiente } from '../../utils/leccion/cursos';

// Las instrucciones pueden venir como array, como JSON en texto o como texto separado por saltos de línea
function parsearInstrucciones(valor) {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor.length ? valor : null;
  if (typeof valor === 'string') {
    try {
      const parseado = JSON.parse(valor);
      if (Array.isArray(parseado)) return parseado.length ? parseado : null;
    } catch {
      // No era JSON, seguimos
    }
    const lineas = valor.split(/\r?\n|\|/).map((l) => l.trim()).filter(Boolean);
    return lineas.length ? lineas : null;
  }
  return null;
}

// La columna practica es JSON: normalmente llega como objeto, pero se acepta también como texto
function parsearPractica(valor) {
  if (typeof valor !== 'string') return valor ?? null;
  try {
    return JSON.parse(valor);
  } catch {
    return null;
  }
}

// La BD guarda los tipos en minúscula y sin tildes
const TIPOS_CON_TILDE = { practica: 'Práctica', teoria: 'Teoría' };

// "video" -> "Video", "practica" -> "Práctica"
function nombreDelTipo(texto) {
  if (!texto) return texto;
  if (TIPOS_CON_TILDE[texto]) return TIPOS_CON_TILDE[texto];
  return String(texto).charAt(0).toUpperCase() + String(texto).slice(1);
}

// Pasa un Ejercicio del backend al formato que usan las pantallas
function mapearLeccion(ejercicio) {
  return {
    id: ejercicio.id,
    cursoId: ejercicio.cursoId,
    orden: ejercicio.orden,
    titulo: ejercicio.titulo,
    descripcion: ejercicio.descripcion,
    tipo: nombreDelTipo(ejercicio.tipo) || 'Lección',
    xp: ejercicio.xpRecompensa ?? 0,
    videoId: ejercicio.youtubeId || null,
    textoTeoria: ejercicio.textoTeoria || ejercicio.descripcion || null,
    textoDestacado: ejercicio.textoDestacado || null,
    instrucciones: parsearInstrucciones(ejercicio.instrucciones),
    cuerda: ejercicio.cuerda ?? null,
    trasteObjetivo: ejercicio.trasteObjetivo ?? null,
    practica: parsearPractica(ejercicio.practica),
    omitida: !!ejercicio.omitida,
    dotLeft: ejercicio.dotLeft || null,
    dotBottom: ejercicio.dotBottom || null,
    estado: ejercicio.completado ? 'completada' : ejercicio.desbloqueado ? 'disponible' : 'bloqueada',
  };
}

// Lo que cambia al completar o saltear: el progreso, el XP, los rankings y las clases pendientes
const CLAVES_PROGRESO = ['mapa', 'resumen', 'rankings', 'rankingGrupo', 'pendientes'];


export const leccionesService = {
  obtenerCursos: async (perfilId) =>
    (await pedir(() => axiosClient.get(ENDPOINTS.cursos(perfilId))))?.cursos || [],

  obtenerDetalleCurso: async (perfilId, cursoId) => {
    const curso = await pedir(() => axiosClient.get(ENDPOINTS.cursoDetalle(perfilId, cursoId)));
    return {
      ...curso,
      lecciones: (curso?.lecciones || []).map(mapearLeccion),
    };
  },

  // Lo que necesita el Home. Sin curso elegido solo trae la lista de cursos (es lo único que se ve);
  // con curso elegido trae también sus ejercicios, pidiendo las dos cosas a la vez.
  // Si no hay cursos, la lista llega vacía y la pantalla lo explica (nunca un curso inventado)
  obtenerMapa: async (perfilId, cursoIdElegido) => {
    if (!cursoIdElegido) {
      const cursos = await leccionesService.obtenerCursos(perfilId);
      return { cursos, curso: null, lecciones: [] };
    }

    const [cursos, detalle] = await Promise.all([
      leccionesService.obtenerCursos(perfilId),
      leccionesService.obtenerDetalleCurso(perfilId, cursoIdElegido),
    ]);
    const cursoActual = cursos.find((c) => c.id === cursoIdElegido) || {};
    return { cursos, curso: { ...cursoActual, ...detalle }, lecciones: detalle.lecciones };
  },

  // Resumen de progreso de todos los cursos (para la pantalla de Progreso y Logros).
  // Usa el endpoint /progreso del backend; si no existe (backend viejo) lo arma a mano.
  obtenerResumen: async (perfilId) => {
    try {
      const data = await pedir(() => axiosClient.get(ENDPOINTS.progreso(perfilId)));
      if (data) return data;
    } catch (error) {
      if (error.status !== 404) throw error;
    }

    const cursos = await leccionesService.obtenerCursos(perfilId);
    const detalles = await Promise.all(
      cursos.map((c) => leccionesService.obtenerDetalleCurso(perfilId, c.id)) // Si uno falla, falla todo: mejor un error con "Reintentar" que un 0% falso
    );
    const resumenCursos = detalles.map((d, i) => {
      const completadas = d.lecciones.filter((l) => l.estado === 'completada').length;
      const total = d.lecciones.length;
      return {
        ...cursos[i],
        totalLecciones: total,
        leccionesCompletadas: completadas,
        porcentaje: total ? Math.round((completadas / total) * 100) : 0,
        proximaLeccion: d.lecciones.find((l) => l.estado === 'disponible')?.titulo || null,
      };
    });
    return {
      perfilId,
      cursos: resumenCursos,
      totalCursos: cursos.length,
      cursosCompletados: cursos.filter((c) => c.completado).length, // Con pendientes no cuenta como terminado
      totalLecciones: resumenCursos.reduce((acc, c) => acc + c.totalLecciones, 0),
      leccionesCompletadas: resumenCursos.reduce((acc, c) => acc + c.leccionesCompletadas, 0),
      cursoActual: cursoPendiente(resumenCursos) || resumenCursos[resumenCursos.length - 1] || null,
    };
  },

  // Con omitida, el alumno salteó la detección: desbloquea la siguiente lección pero no suma XP y la
  // clase queda pendiente. `motivo` (solo con omitida): MOTIVO_NO_ME_SALIO; si no, el backend usa 'salteada'.
  completarLeccion: async (perfilId, cursoId, leccionId, { omitida = false, motivo = null } = {}) => {
    try {
      const cuerpo = omitida ? { omitida: true, ...(motivo ? { motivo } : {}) } : undefined;
      // El progreso, el XP y los rankings cambian: lo que está en la caché deja de valer
      const datos = await modificar(
        () => axiosClient.post(ENDPOINTS.completarLeccion(perfilId, cursoId, leccionId), cuerpo),
        ...CLAVES_PROGRESO,
      );
      return { ...datos, yaCompletada: false };
    } catch (error) {
      // Repetir una lección ya hecha no es un error para el usuario: simplemente no suma XP
      if (esLeccionYaCompletada(error)) {
        return { xpGanada: 0, xpTotal: null, yaCompletada: true };
      }
      throw error;
    }
  },

  // Las clases pendientes del perfil: [{ leccionId, cursoId, cursoTitulo, titulo, motivo, omitidaEn, avisar }],
  // de la más vieja a la más nueva. `avisar`: toca recordarla en Inicio.
  obtenerPendientes: async (perfilId) =>
    (await pedir(() => axiosClient.get(ENDPOINTS.pendientes(perfilId)))) || [],

  // "Más tarde" en el aviso de Inicio: vuelve a recordarla dentro de unas clases
  posponerPendiente: (perfilId, leccionId) =>
    modificar(() => axiosClient.post(ENDPOINTS.posponerPendiente(perfilId, leccionId)), 'pendientes'),

  // Saltea varias en orden (sin XP) y vence la caché una sola vez al final, también si alguna falla
  saltearLecciones: async (perfilId, cursoId, leccionIds) => {
    try {
      for (const leccionId of leccionIds) {
        try {
          await pedir(() => axiosClient.post(ENDPOINTS.completarLeccion(perfilId, cursoId, leccionId), { omitida: true }));
        } catch (error) {
          if (!esLeccionYaCompletada(error)) throw error;
        }
      }
    } finally {
      invalidar(...CLAVES_PROGRESO);
    }
  },
};
