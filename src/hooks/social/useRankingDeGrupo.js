// Archivo: src/hooks/social/useRankingDeGrupo.js
// El ranking del grupo que se ve en el chat: cargarlo, invitar al grupo y aceptar la invitación.
// Si la consulta falla no tira abajo el chat: queda el último ranking cargado y, si no había ninguno,
// rankingFallo lo distingue de "el grupo no tiene ranking".
import { useCallback, useState } from 'react';
import { useServicioRankings } from '../useServicios';
import { SIN_RANKING } from '../../utils/social/mensajesChat';

// - onError(mensaje): dónde mostrar el error de invitar o aceptar (null para borrarlo).
export function useRankingDeGrupo({ miId, grupoId, onError }) {
  const rankingsService = useServicioRankings();
  // SIN_RANKING mientras no hay respuesta del servidor
  const [ranking, setRanking] = useState(SIN_RANKING);
  const [errorRanking, setErrorRanking] = useState(false);
  const [cargandoRanking, setCargandoRanking] = useState(false);
  const [accionRanking, setAccionRanking] = useState(false);

  const cargarRanking = useCallback(async () => {
    setCargandoRanking(true);
    try {
      setRanking(await rankingsService.deGrupo(miId, grupoId));
      setErrorRanking(false);
    } catch {
      setErrorRanking(true);
    } finally {
      setCargandoRanking(false);
    }
  }, [rankingsService, miId, grupoId]);

  const ejecutar = async (accion) => {
    setAccionRanking(true);
    onError(null);
    try {
      await accion();
    } catch (e) {
      onError(e.message);
    } finally {
      setAccionRanking(false);
    }
  };

  // Crea el ranking y manda la invitación al grupo; quien invita queda adentro.
  // traerNuevos: la invitación llega como mensaje del chat y se pide ya, sin esperar la consulta periódica.
  const invitar = (traerNuevos) => ejecutar(async () => {
    await rankingsService.invitar(miId, grupoId);
    await cargarRanking();
    await traerNuevos();
  });

  const aceptar = () => ejecutar(async () => {
    await rankingsService.aceptar(miId, grupoId);
    await cargarRanking();
  });

  return {
    ranking,
    rankingFallo: errorRanking && ranking === SIN_RANKING,
    cargandoRanking,
    accionRanking,
    cargarRanking,
    invitar,
    aceptar,
  };
}
