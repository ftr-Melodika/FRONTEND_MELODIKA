// Archivo: src/services/cuenta/perfilesService.js
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { pedir, modificar } from '../../api/pedir';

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
// porque se manda solo lo que cambió (ver cambiosDePerfil en utils/formularioPerfil.js).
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
      // Si la cuenta no tiene perfiles, el backend devuelve data: null
      const lista = (await pedir(() => axiosClient.get(ENDPOINTS.obtenerPerfiles))) || [];
      return lista.map(normalizarPerfil);
    } catch (error) {
      if (error.status === 401 || error.status === 403) error.isAuthError = true;
      throw error;
    }
  },

  // Vuelve a pedir un perfil para refrescar XP y racha
  obtenerPerfil: async (id) => {
    try {
      return normalizarPerfil(await pedir(() => axiosClient.get(ENDPOINTS.perfilPorId(id))));
    } catch (error) {
      // Backend viejo sin GET /perfiles/:id: lo buscamos en la lista
      if (error.status === 404) {
        const perfiles = await perfilesService.obtenerPerfiles();
        return perfiles.find((p) => p.id === id) || null;
      }
      throw error;
    }
  },

  crearPerfil: async (datosPerfil) =>
    normalizarPerfil(await modificar(() => axiosClient.post(ENDPOINTS.crearPerfil, aBodyBackend(datosPerfil, { completarVacios: true })), 'perfiles')),

  // El nombre, el usuario y la foto también se ven en rankings, grupos, amigos y perfiles públicos
  editarPerfil: async (id, datosActualizados) =>
    normalizarPerfil(await modificar(
      () => axiosClient.put(ENDPOINTS.perfilPorId(id), aBodyBackend(datosActualizados)),
      'perfiles', 'perfil', 'rankingGrupo', 'misGrupos', 'amigos', 'perfilSocial',
    )),

  eliminarPerfil: async (id) => {
    await modificar(() => axiosClient.delete(ENDPOINTS.perfilPorId(id)), 'perfiles');
  },
};
