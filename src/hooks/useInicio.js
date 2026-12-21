// Archivo: src/hooks/useInicio.js
// Los datos del Inicio, cada bloque por su lado: si uno falla, los demás se ven igual.
// Todo sale de consultas que ya usan otras pantallas (misma caché): al abrir Cursos, Logros o Grupos ya están.
import { useMemo } from 'react';
import {
  useMapa, useResumen, useCanciones, useEstrellasCanciones, useMisRankings, useMisGrupos, useCantidadSolicitudes,
  useActualizarAlEnfocar, mensajeError,
} from './useConsultas';
import { cursoDestacado, avanceDelCurso } from '../utils/leccion/cursos';
import { armarLogros } from '../utils/logros';
import { useGruposVistos } from './social/useGruposVistos';
import { gruposRecientes, porcentajeProgreso, mejorPuesto, logrosConseguidos } from '../utils/inicio';

const INTERVALO_NOTIFICACIONES_MS = 30000; // Igual que la campanita
const INTERVALO_GRUPOS_MS = 15000; // Para que aparezcan solos los mensajes nuevos de los grupos

// Lo que necesita cada bloque para mostrar cargando, error con "Reintentar" o sus datos
const estadoDe = (consulta) => ({
  cargando: consulta.isPending,
  error: mensajeError(consulta),
  reintentando: consulta.isFetching,
  reintentar: () => consulta.refetch(),
});

export function useInicio(perfil, { enfocada }) {
  const perfilId = perfil?.id;
  // La lista de cursos (la misma que abre Cursos)
  const consultaCursos = useMapa(perfilId, null);
  const consultaResumen = useResumen(perfilId);
  const consultaCanciones = useCanciones();
  const consultaEstrellas = useEstrellasCanciones(perfilId);
  const consultaRankings = useMisRankings(perfilId);
  const consultaGrupos = useMisGrupos(perfilId, '', { intervalo: enfocada ? INTERVALO_GRUPOS_MS : false });
  // Como la campanita: se actualiza cada 30 s mientras Inicio está a la vista
  const consultaSolicitudes = useCantidadSolicitudes(perfilId, { intervalo: enfocada ? INTERVALO_NOTIFICACIONES_MS : false });

  useActualizarAlEnfocar(consultaCursos);
  useActualizarAlEnfocar(consultaResumen);
  useActualizarAlEnfocar(consultaEstrellas);
  useActualizarAlEnfocar(consultaRankings);
  useActualizarAlEnfocar(consultaGrupos);
  useActualizarAlEnfocar(consultaSolicitudes);

  const cursos = consultaCursos.data?.cursos;
  const cursoActual = useMemo(() => (cursos?.length ? cursoDestacado(cursos) : null), [cursos]);

  // Los logros de canciones necesitan el catálogo y las estrellas: si alguno falló, no se muestra un número que mentiría
  const resumen = consultaResumen.data;
  const sinCanciones = !!mensajeError(consultaCanciones) || !!mensajeError(consultaEstrellas)
    || consultaCanciones.isPending || consultaEstrellas.isPending;
  const logros = useMemo(() => {
    if (!resumen || sinCanciones) return null;
    return logrosConseguidos(armarLogros({ resumen, perfil, canciones: consultaCanciones.data ?? [], estrellas: consultaEstrellas.data ?? {} }));
  }, [resumen, sinCanciones, perfil, consultaCanciones.data, consultaEstrellas.data]);

  const rankings = consultaRankings.data;
  const gruposVistos = useGruposVistos(perfilId, consultaGrupos.data);

  return {
    curso: {
      ...estadoDe(consultaCursos),
      hayCursos: !!cursos?.length,
      actual: cursoActual,
      avance: avanceDelCurso(cursoActual),
    },
    avances: {
      logros,
      // null mientras carga o si falló: la tarjetita muestra solo su nombre
      progreso: resumen ? porcentajeProgreso(resumen) : null,
      // undefined: todavía no se sabe; null: no participa en ningún ranking
      ranking: rankings ? mejorPuesto(rankings) : undefined,
    },
    grupos: {
      ...estadoDe(consultaGrupos),
      lista: gruposRecientes(consultaGrupos.data),
      hayGrupos: !!consultaGrupos.data?.length,
      vistos: gruposVistos, // Para el puntito de "mensaje nuevo"
    },
    notificaciones: {
      ...estadoDe(consultaSolicitudes),
      cantidad: consultaSolicitudes.data ?? 0,
    },
  };
}
