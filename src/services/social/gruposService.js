// Archivo: src/services/social/gruposService.js
// Grupos y sus mensajes. miPerfilId es siempre el perfil activo.
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { pedir, modificar } from '../../api/pedir';
import { marcarViejo } from '../../api/queryClient';

export const gruposService = {
  // texto (opcional): filtra por nombre del grupo o de otro integrante
  misGrupos: async (miPerfilId, texto = '') =>
    (await pedir(() => axiosClient.get(ENDPOINTS.gruposMios(miPerfilId), { params: texto ? { q: texto } : undefined }))) || [],

  // A un grupo solo se entra cuando alguien de adentro te agrega
  // datos: { nombre, descripcion, miembroIds? } (miembroIds: ids de amigos aceptados)
  crear: (miPerfilId, datos) =>
    modificar(() => axiosClient.post(ENDPOINTS.grupos(miPerfilId), datos), 'misGrupos'),

  obtener: (miPerfilId, grupoId) =>
    pedir(() => axiosClient.get(ENDPOINTS.grupo(miPerfilId, grupoId))),

  salir: (miPerfilId, grupoId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.grupoSalir(miPerfilId, grupoId)), 'misGrupos', 'rankings', 'rankingGrupo'),

  // De acá hasta cambiarAjustes, todas devuelven el mismo detalle que obtener(). Son de admins,
  // salvo editar y agregarMiembros si los permisos del grupo dejan a todos
  // cambios: { nombre?, descripcion?, fotoUrl? } (descripcion vacía la borra; fotoUrl null la quita)
  editar: (miPerfilId, grupoId, cambios) =>
    modificar(() => axiosClient.patch(ENDPOINTS.grupo(miPerfilId, grupoId), cambios), 'misGrupos', 'rankings', 'rankingGrupo'),

  // miembroIds: solo amigos. También deja volver a quien habían sacado
  agregarMiembros: (miPerfilId, grupoId, miembroIds) =>
    modificar(() => axiosClient.post(ENDPOINTS.grupoMiembros(miPerfilId, grupoId), { miembroIds }), 'misGrupos'),

  sacarMiembro: (miPerfilId, grupoId, miembroId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.grupoMiembro(miPerfilId, grupoId, miembroId)), 'misGrupos', 'rankings', 'rankingGrupo'),

  nombrarAdmin: (miPerfilId, grupoId, miembroId) =>
    modificar(() => axiosClient.post(ENDPOINTS.grupoMiembroAdmin(miPerfilId, grupoId, miembroId)), 'misGrupos'),

  quitarAdmin: (miPerfilId, grupoId, miembroId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.grupoMiembroAdmin(miPerfilId, grupoId, miembroId)), 'misGrupos'),

  // Solo admins. ajustes: { soloAdminsEnvian?, todosEditan?, todosAgregan? }
  cambiarAjustes: (miPerfilId, grupoId, ajustes) =>
    modificar(() => axiosClient.patch(ENDPOINTS.grupoAjustes(miPerfilId, grupoId), ajustes), 'misGrupos'),

  // params: { despues, limit } para los nuevos, { antes } para la página anterior, o nada para los últimos
  mensajes: async (miPerfilId, grupoId, params) => {
    const data = await pedir(() => axiosClient.get(ENDPOINTS.grupoMensajes(miPerfilId, grupoId), { params }));
    return { mensajes: data?.mensajes || [], hayMasAnteriores: !!data?.hayMasAnteriores };
  },

  // La lista de grupos (pesada por las fotos) no se vuelve a bajar con cada mensaje: queda vencida
  // y se pide al volver a verla
  enviarMensaje: async (miPerfilId, grupoId, contenido) => {
    const mensaje = await pedir(() => axiosClient.post(ENDPOINTS.grupoMensajes(miPerfilId, grupoId), { contenido }));
    marcarViejo('misGrupos');
    return mensaje;
  },
};
