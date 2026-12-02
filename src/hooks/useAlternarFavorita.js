// Archivo: src/hooks/useAlternarFavorita.js
// Marca o desmarca una canción como favorita del perfil activo. El corazón cambia al instante y,
// si el servidor no lo guarda, vuelve a como estaba y se avisa.
import { useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { queryClient } from '../api/queryClient';
import { useServicioCanciones } from './useServicios';

export function useAlternarFavorita(perfilId) {
  const cancionesService = useServicioCanciones();
  // Canciones cuyo cambio todavía se está guardando: un segundo toque rápido sobre la misma se ignora
  const guardando = useRef(new Set());
  return useCallback(async (cancion) => {
    if (guardando.current.has(cancion.id)) return;
    guardando.current.add(cancion.id);
    const clave = ['cancionesFavoritas', perfilId];
    await queryClient.cancelQueries({ queryKey: clave }); // Que una lectura vieja no pise el cambio
    const actuales = () => queryClient.getQueryData(clave) ?? [];
    const eraFavorita = actuales().includes(cancion.id);
    // Cambia solo esta canción: los cambios de otras canciones hechos mientras tanto no se tocan
    const poner = (esFavorita) => {
      const sinEsta = actuales().filter((id) => id !== cancion.id);
      queryClient.setQueryData(clave, esFavorita ? [...sinEsta, cancion.id] : sinEsta);
    };
    poner(!eraFavorita);
    try {
      await (eraFavorita ? cancionesService.quitarFavorita : cancionesService.marcarFavorita)(perfilId, cancion.id);
    } catch (error) {
      poner(eraFavorita);
      Alert.alert('No se pudo guardar tu favorita', error.message);
    } finally {
      guardando.current.delete(cancion.id);
    }
  }, [perfilId]);
}
