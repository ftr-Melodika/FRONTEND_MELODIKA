// Archivo: src/hooks/ui/useInformarSalteo.js
// Una práctica de la vista inmersiva le avisa a LeccionScreen (por VistaLeccionContext) si ya se
// puede saltear, para el cartelito de arriba a la izquierda, y si el menú de pausa tiene que bloquear
// "Saltear". Al desmontarse (otra consigna, fin de la práctica) deja de ofrecerlo.
// Fuera de la vista inmersiva no hace nada: la práctica muestra su propio botón "Saltear".
import { useEffect } from 'react';
import { useVistaLeccion } from '../../context/VistaLeccionContext';

export function useInformarSalteo({ disponible, menuBloqueado = false }) {
  const { inmersivo, informarSalteo } = useVistaLeccion();
  const activo = inmersivo && !!informarSalteo;

  useEffect(() => {
    if (!activo) return;
    informarSalteo({ disponible, menuBloqueado });
  }, [activo, informarSalteo, disponible, menuBloqueado]);

  useEffect(() => {
    if (!activo) return undefined;
    return () => informarSalteo({ disponible: false, menuBloqueado: false });
  }, [activo, informarSalteo]);
}
