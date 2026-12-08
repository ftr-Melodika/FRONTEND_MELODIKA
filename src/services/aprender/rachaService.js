// Archivo: src/services/aprender/rachaService.js
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { modificar } from '../../api/pedir';

export const rachaService = {
  // Le pide al backend que revise/actualice la racha de un perfil.
  // El backend es el único que decide si la racha sube, se mantiene o se reinicia,
  // y si corresponde mostrar la animación (mostrarAnimacion).
  chequearRacha: async (perfilId) => {
    try {
      // El controller responde { success: true, data: { exito, mostrarAnimacion, rachaAnterior, rachaActual, mensaje } }
      // La racha se ve en el progreso y en los rankings: lo guardado vence
      return await modificar(() => axiosClient.post(ENDPOINTS.racha(perfilId)), 'resumen', 'rankings', 'rankingGrupo');
    } catch (error) {
      console.log('Error chequeando la racha:', error.message);
      // Si falla, devolvemos un resultado neutro para no romper el flujo de "Terminar lección".
      // `error: true` deja que la pantalla avise que la racha no se pudo actualizar.
      return { exito: false, mostrarAnimacion: false, error: true };
    }
  }
};