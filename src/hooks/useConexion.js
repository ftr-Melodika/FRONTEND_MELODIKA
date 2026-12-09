// Archivo: src/hooks/useConexion.js
// Si el celular tiene internet ahora. Lee el mismo dato que usa la caché (onlineManager, conectado a
// NetInfo en api/queryClient.js), así el cartel y la recarga automática nunca se contradicen.
import { useSyncExternalStore } from 'react';
import { onlineManager } from '@tanstack/react-query';

const suscribir = (avisar) => onlineManager.subscribe(avisar);
const leer = () => onlineManager.isOnline();

export function useConexion() {
  return useSyncExternalStore(suscribir, leer, leer);
}
