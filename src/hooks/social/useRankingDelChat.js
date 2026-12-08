// Archivo: src/hooks/social/useRankingDelChat.js
// El ranking del grupo dentro del chat: lo que se sabe de él (con caché) y las acciones de invitar y aceptar.
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useRankingGrupo, mensajeError } from '../useConsultas';
import { useServicioRankings } from '../useServicios';
import { useAccion } from '../ui/useAccion';
import { SIN_RANKING } from '../../utils/social/mensajesChat';

// Si el ranking falla no tiramos abajo el chat: solo se avisa en su pestaña
export function useRankingDelChat(miId, grupoId) {
  const consulta = useRankingGrupo(miId, grupoId);
  const { refetch } = consulta;

  // Se actualiza cada vez que se entra al chat (sin repetir un pedido que ya está en curso)
  useFocusEffect(useCallback(() => { refetch({ cancelRefetch: false }); }, [refetch]));

  return {
    // SIN_RANKING mientras no haya respuesta del servidor
    ranking: consulta.data ?? SIN_RANKING,
    errorRanking: mensajeError(consulta),
    recargarRanking: refetch,
  };
}

export function useAccionesRanking(miId, grupoId, { recargarRanking, ponerseAlDia, onError }) {
  const rankingsService = useServicioRankings();
  const { ocupado: accionRanking, ejecutar } = useAccion(onError);

  // El botón sigue ocupado hasta tener el ranking nuevo: así no se repite la acción.
  // Crea el ranking y manda la invitación al grupo (llega como mensaje del chat); quien invita queda adentro
  const invitarARanking = useCallback(() => ejecutar(async () => {
    await rankingsService.invitar(miId, grupoId);
    await recargarRanking({ cancelRefetch: false });
    await ponerseAlDia();
  }), [ejecutar, rankingsService, miId, grupoId, recargarRanking, ponerseAlDia]);

  const aceptarRanking = useCallback(() => ejecutar(async () => {
    await rankingsService.aceptar(miId, grupoId);
    await recargarRanking({ cancelRefetch: false });
  }), [ejecutar, rankingsService, miId, grupoId, recargarRanking]);

  return { accionRanking, invitarARanking, aceptarRanking };
}
