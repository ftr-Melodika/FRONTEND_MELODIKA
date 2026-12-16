// Archivo: src/services/cuenta/perfilesService.js
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { crearErrorApp } from '../../utils/errorUtils';
import { invalidar } from '../../api/queryClient';

// El backend devuelve la entidad Perfil en camelCase (avatarUrl, fechaNacimiento...).
// Normalizamos acá para que las pantallas siempre lean los mismos nombres.
export function normalizarPerfil(perfil) {
  if (!perfil) return null;
  const fecha = perfil.fechaNacimiento ?? perfil.fecha_nacimiento ?? null;
  return {
    ...perfil,
    avatarUrl: perfil.avatarUrl ?? perfil.avatar_url ?? perfil.foto ?? null,
    // La BD devuelve un timestamp; nos quedamos con AAAA-MM-DD
    fechaNacimiento: fecha ? String(fecha).slice(0, 10) : null,
    xp: Number(perfil.xp) || 0,
    racha: Number(perfil.racha) || 0,
    // Modo zurdo: espeja mástiles, riffs, videos y dibujos (ver useZurdo). Apagado si no viene.
    esZurdo: (perfil.esZurdo ?? perfil.es_zurdo) === true,
  };
}

// Traduce los datos del formulario a lo que espera el backend.
// completarVacios: al crear se mandan la foto y la fecha aunque falten (como null). Al editar no,
// porque se manda solo lo que cambió (ver cambiosDelPerfil en utils/cuenta/perfil.js).
function aBodyBackend(datos, { completarVacios = false } = {}) {
  const { foto, avatarUrl, fechaNacimiento, fecha_nacimiento, ...resto } = datos;
  const body = { ...resto };
  const avatar = avatarUrl ?? foto;
  const fecha = fecha_nacimiento ?? fechaNacimiento;
  if (avatar !== undefined || completarVacios) body.avatarUrl = avatar ?? null;
  if (fecha !== undefined || completarVacios) body.fecha_nacimiento = fecha ?? null;
  return body;
}

export const perfilesService = {
  obtenerPerfiles: async () => {
    try {
      const response = await axiosClient.get(ENDPOINTS.obtenerPerfiles);
      // Si la cuenta no tiene perfiles, el backend devuelve data: null
      const lista = response.data?.data || [];
      return lista.map(normalizarPerfil);
    } catch (error) {
      const esDeSesion = error.response?.status === 401 || error.response?.status === 403;
      throw Object.assign(crearErrorApp(error), { isAuthError: esDeSesion });
    }
  },

  // Vuelve a pedir un perfil para refrescar XP y racha
  obtenerPerfil: async (id) => {
    try {
      const response = await axiosClient.get(ENDPOINTS.perfilPorId(id));
      return normalizarPerfil(response.data.data);
    } catch (error) {
      // Backend viejo sin GET /perfiles/:id: lo buscamos en la lista
      if (error.response?.status === 404) {
        const perfiles = await perfilesService.obtenerPerfiles();
        return perfiles.find((p) => p.id === id) || null;
      }
      throw crearErrorApp(error);
    }
  },

  crearPerfil: async (datosPerfil) => {
    try {
      const response = await axiosClient.post(ENDPOINTS.crearPerfil, aBodyBackend(datosPerfil, { completarVacios: true }));
      invalidar('perfiles');
      return normalizarPerfil(response.data.data);
    } catch (error) {
      throw crearErrorApp(error);
    }
  },

  // datosActualizados: solo lo que cambió; para borrar pais, avatarUrl o genero: quitar: ['pais', ...]
  editarPerfil: async (id, datosActualizados) => {
    try {
      const response = await axiosClient.put(ENDPOINTS.perfilPorId(id), aBodyBackend(datosActualizados));
      invalidar('perfiles');
      return normalizarPerfil(response.data.data);
    } catch (error) {
      throw crearErrorApp(error);
    }
  },

  eliminarPerfil: async (id) => {
    try {
      const response = await axiosClient.delete(ENDPOINTS.perfilPorId(id));
      invalidar('perfiles');
      return response.data;
    } catch (error) {
      throw crearErrorApp(error);
    }
  },
};
