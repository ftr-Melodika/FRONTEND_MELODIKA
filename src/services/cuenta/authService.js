// Archivo: src/services/cuenta/authService.js
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { crearErrorApp } from '../../utils/errorUtils';
import { pedir } from '../../api/pedir';

export const authService = {
  login: async (email, password) => {
    try {
      const response = await axiosClient.post(ENDPOINTS.login, { email, password });
      // El backend responde { success, message, data: { token, refreshToken, expiresAt, cuenta } }
      const { token, refreshToken, expiresAt, cuenta } = response.data?.data || response.data || {};
      if (!token) throw new Error('El servidor no devolvió un token de sesión.');
      return { token, refreshToken, expiresAt, cuenta };
    } catch (error) {
      // Atrapamos el error crudo, lo traducimos y lo volvemos a lanzar.
      // Se conserva el codigo del backend (ej: EMAIL_NO_CONFIRMADO) para que la pantalla lo reconozca.
      throw crearErrorApp(error);
    }
  },

  // Reenvía el mail de confirmación. El backend responde lo mismo exista o no la cuenta:
  // se devuelve su message para mostrarlo tal cual.
  reenviarConfirmacion: async (email) => {
    try {
      const response = await axiosClient.post(ENDPOINTS.reenviarConfirmacion, { email });
      return response.data?.message;
    } catch (error) {
      throw crearErrorApp(error);
    }
  },

  cambiarPassword: async (passwordActual, passwordNueva) => {
    await pedir(() => axiosClient.put(ENDPOINTS.cambiarPassword, { passwordActual, passwordNueva }));
  },

  // Pide el mail de recuperación. El backend responde lo mismo exista o no la cuenta:
  // se devuelve su message para mostrarlo tal cual.
  recuperarPassword: async (email) => {
    try {
      const response = await axiosClient.post(ENDPOINTS.recuperarPassword, { email });
      return response.data?.message;
    } catch (error) {
      throw crearErrorApp(error);
    }
  },

  // Borra la cuenta con todos sus perfiles y datos. Con email hace falta la contraseña; con Google no.
  eliminarCuenta: async (password) => {
    await pedir(() => axiosClient.delete(ENDPOINTS.eliminarCuenta, { data: password ? { password } : {} }));
  },

  // fechaNacimiento (AAAA-MM-DD): el backend solo la usa para controlar la edad mínima, no la guarda
  registrar: async (nombre, email, password, fechaNacimiento) => {
    try {
      const response = await axiosClient.post(ENDPOINTS.register, {
        nombre: nombre,
        email: email,
        password: password,
        fecha_nacimiento: fechaNacimiento,
      });
      return response.data;
    } catch (error) {
      throw crearErrorApp(error);
    }
  }
};