// Archivo: src/services/cuenta/terminosService.js
// La aceptación de los términos, que el backend guarda por cuenta con su fecha y versión.
import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../config/api';
import { pedir } from '../../api/pedir';

export const terminosService = {
  // { aceptados, versionVigente, aceptadosEn }
  obtenerEstado: () => pedir(() => axiosClient.get(ENDPOINTS.terminos)),
  // Devuelve lo mismo. 409 si `version` ya no es la vigente
  aceptar: (version) => pedir(() => axiosClient.post(ENDPOINTS.terminos, { version })),
};
