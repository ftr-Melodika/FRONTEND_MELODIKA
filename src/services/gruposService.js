// Archivo: src/services/gruposService.js
// Grupos y sus mensajes. miPerfilId es siempre el perfil activo.
import axiosClient from '../api/axiosClient';
import { ENDPOINTS } from '../config/api';
import { pedir, modificar } from '../api/pedir';

export const gruposService = {
  misGrupos: async (miPerfilId) =>
    (await pedir(() => axiosClient.get(ENDPOINTS.gruposMios(miPerfilId)))) || [],

  buscar: async (miPerfilId, texto) =>
    (await pedir(() => axiosClient.get(ENDPOINTS.gruposBuscar(miPerfilId), { params: { q: texto } }))) || [],

  // datos: { nombre, descripcion, miembroIds?, esPrivado? } (miembroIds: ids de amigos aceptados)
  // Un grupo privado vuelve con su código (8 letras o números) en `codigo`
  crear: (miPerfilId, datos) =>
    modificar(() => axiosClient.post(ENDPOINTS.grupos(miPerfilId), datos), 'misGrupos'),

  obtener: (miPerfilId, grupoId) =>
    pedir(() => axiosClient.get(ENDPOINTS.grupo(miPerfilId, grupoId))),

  // codigo: solo para grupos privados. Devuelve { grupoId, unido, grupo }
  unirse: (miPerfilId, grupoId, codigo) =>
    modificar(() => axiosClient.post(ENDPOINTS.grupoUnirse(miPerfilId, grupoId), codigo ? { codigo } : undefined), 'misGrupos'),

  // Entrar a un grupo privado sabiendo solo su código. Devuelve { grupoId, unido, grupo }
  unirseConCodigo: (miPerfilId, codigo) =>
    modificar(() => axiosClient.post(ENDPOINTS.gruposUnirseConCodigo(miPerfilId), { codigo }), 'misGrupos'),

  salir: (miPerfilId, grupoId) =>
    modificar(() => axiosClient.delete(ENDPOINTS.grupoSalir(miPerfilId, grupoId)), 'misGrupos', 'rankings', 'rankingGrupo'),

  // params: { despues } para los nuevos, { antes } para la página anterior, o nada para los últimos
  mensajes: async (miPerfilId, grupoId, params) => {
    const data = await pedir(() => axiosClient.get(ENDPOINTS.grupoMensajes(miPerfilId, grupoId), { params }));
    return { mensajes: data?.mensajes || [], hayMasAnteriores: !!data?.hayMasAnteriores };
  },

  enviarMensaje: (miPerfilId, grupoId, contenido) =>
    modificar(() => axiosClient.post(ENDPOINTS.grupoMensajes(miPerfilId, grupoId), { contenido }), 'misGrupos'),
};
