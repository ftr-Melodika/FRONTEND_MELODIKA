// Archivo: src/api/pedir.js
// Lo que comparten los services para llamar al backend (el patrón de gruposService).
import { errorDeServidor } from '../utils/errorUtils';
import { invalidar } from './queryClient';

// Para leer: devuelve response.data.data o lanza un Error con el texto listo para mostrar
// (y en `status` el código HTTP y en `codigo` el del backend, si el servidor llegó a responder)
export async function pedir(llamada) {
  try {
    const response = await llamada();
    return response.data?.data;
  } catch (error) {
    // Solo en desarrollo (Metro): la causa real, porque al alumno se le muestra un texto genérico
    if (__DEV__) {
      console.warn('[pedir] falló', error?.config?.method, error?.config?.url, '→', error?.response?.status ?? error?.code ?? error?.message, error?.response?.data?.message ?? '');
    }
    throw errorDeServidor(error);
  }
}

// Para lo que cambia datos: después de que sale bien, lo que está en caché con esos nombres vence
export async function modificar(llamada, ...claves) {
  const datos = await pedir(llamada);
  invalidar(...claves);
  return datos;
}
