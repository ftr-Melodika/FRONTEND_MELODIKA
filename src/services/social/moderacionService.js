// Archivo: src/services/social/moderacionService.js
// Denunciar y bloquear. miPerfilId es siempre el perfil activo; el bloqueo vale para toda la cuenta.
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { pedir, modificar } from '../../api/pedir';

// Bloquear corta la amistad y las solicitudes, y cambia lo que se ve en grupos y rankings
const CLAVES_AFECTADAS = ['misGrupos', 'solicitudes', 'solicitudesConteo', 'amigos', 'perfilSocial', 'invitacionRecibida', 'rankings', 'rankingGrupo'];

export const moderacionService = {
  // motivo: uno de MOTIVOS_DENUNCIA (utils/social/moderacion). detalle: texto opcional
  denunciarMensaje: (miPerfilId, grupoId, mensajeId, motivo, detalle) =>
    pedir(() => axiosClient.post(ENDPOINTS.denunciaMensaje(miPerfilId, grupoId, mensajeId), { motivo, detalle: detalle || null })),

  denunciarPerfil: (miPerfilId, otroId, motivo, detalle) =>
    pedir(() => axiosClient.post(ENDPOINTS.denunciaPerfil(miPerfilId, otroId), { motivo, detalle: detalle || null })),

  bloqueados: async (miPerfilId) =>
    (await pedir(() => axiosClient.get(ENDPOINTS.bloqueados(miPerfilId)))) || [],

  bloquear: (miPerfilId, otroId) =>
    modificar(() => axiosClient.put(ENDPOINTS.bloqueado(miPerfilId, otroId)), ...CLAVES_AFECTADAS),

  desbloquear: (miPerfilId, otroId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.bloqueado(miPerfilId, otroId)), ...CLAVES_AFECTADAS),
};
