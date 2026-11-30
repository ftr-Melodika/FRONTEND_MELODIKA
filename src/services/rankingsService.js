// Archivo: src/services/rankingsService.js
// Rankings de grupo: alguien invita al grupo y cada miembro entra al aceptar. miPerfilId es el perfil activo.
import axiosClient from '../api/axiosClient';
import { ENDPOINTS } from '../config/api';
import { pedir, modificar as modificarYInvalidar } from '../api/pedir';

// Para lo que cambia datos: después de que sale bien, los rankings en caché vencen
const modificar = (llamada) => modificarYInvalidar(llamada, 'rankings', 'rankingGrupo');

export const rankingsService = {
  // Rankings en los que participo: [{ grupoId, grupoNombre, rankingNombre, totalParticipantes, miPosicion }]
  misRankings: async (miPerfilId) =>
    (await pedir(() => axiosClient.get(ENDPOINTS.rankings(miPerfilId)))) || [],

  // { activo, unido, participantes: [{ id, username, avatar_url, xp, racha, posicion }],
  //   nombre, esPrivado, esCreador, solicitudPendiente, solicitudes: [{ id, username, avatar_url }] }
  // "activo" es false si en el grupo todavía nadie creó un ranking. "solicitudes" solo le llega al creador
  deGrupo: async (miPerfilId, grupoId) => {
    const data = await pedir(() => axiosClient.get(ENDPOINTS.rankingGrupo(miPerfilId, grupoId)));
    return {
      activo: !!data?.activo,
      unido: !!data?.unido,
      participantes: data?.participantes || data?.ranking || [],
      nombre: data?.nombre ?? null,
      esPrivado: !!data?.esPrivado,
      esCreador: !!data?.esCreador,
      solicitudPendiente: !!data?.solicitudPendiente,
      solicitudes: data?.solicitudes || [],
    };
  },

  // Crea el ranking del grupo, suma a quien invita y manda la invitación al chat
  invitar: (miPerfilId, grupoId) =>
    modificar(() => axiosClient.post(ENDPOINTS.rankingGrupo(miPerfilId, grupoId))),

  aceptar: (miPerfilId, grupoId) =>
    modificar(() => axiosClient.post(`${ENDPOINTS.rankingGrupo(miPerfilId, grupoId)}/aceptar`)),

  salir: (miPerfilId, grupoId) =>
    modificar(() => axiosClient.delete(`${ENDPOINTS.rankingGrupo(miPerfilId, grupoId)}/salir`)),

  // De acá para abajo, solo quien creó el ranking
  editar: (miPerfilId, grupoId, cambios) =>
    modificar(() => axiosClient.patch(ENDPOINTS.rankingGrupo(miPerfilId, grupoId), cambios)),

  borrar: (miPerfilId, grupoId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.rankingGrupo(miPerfilId, grupoId))),

  aceptarSolicitud: (miPerfilId, grupoId, solicitanteId) =>
    modificar(() => axiosClient.post(`${ENDPOINTS.rankingSolicitud(miPerfilId, grupoId, solicitanteId)}/aceptar`)),

  rechazarSolicitud: (miPerfilId, grupoId, solicitanteId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.rankingSolicitud(miPerfilId, grupoId, solicitanteId))),

  sacarParticipante: (miPerfilId, grupoId, participanteId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.rankingParticipante(miPerfilId, grupoId, participanteId))),
};
