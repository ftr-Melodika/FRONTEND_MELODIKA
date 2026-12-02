// Archivo: src/services/moderacionService.js
// Denunciar mensajes del chat y bloquear perfiles. miPerfilId es siempre el perfil activo.
// Bloquear es solo para mí: dejo de ver los mensajes de esa persona en los chats.
import axiosClient from '../api/axiosClient';
import { ENDPOINTS } from '../config/api';
import { pedir, modificar } from '../api/pedir';

export const moderacionService = {
  // motivo: uno de MOTIVOS_DENUNCIA (utils/moderacion). detalle: texto opcional, hasta 500 caracteres
  denunciarMensaje: (miPerfilId, grupoId, mensajeId, motivo, detalle) =>
    pedir(() => axiosClient.post(ENDPOINTS.denunciaMensaje(miPerfilId, grupoId, mensajeId), { motivo, detalle: detalle || null })),

  bloqueados: async (miPerfilId) =>
    (await pedir(() => axiosClient.get(ENDPOINTS.bloqueados(miPerfilId)))) || [],

  // La vista previa del último mensaje en la lista de grupos cambia, por eso vence 'misGrupos'
  bloquear: (miPerfilId, otroId) =>
    modificar(() => axiosClient.put(ENDPOINTS.bloqueado(miPerfilId, otroId)), 'misGrupos'),

  desbloquear: (miPerfilId, otroId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.bloqueado(miPerfilId, otroId)), 'misGrupos'),
};
