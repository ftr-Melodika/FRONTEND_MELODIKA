// Archivo: src/hooks/microfono/usePedirMicrofono.js
// Para las pantallas que usan el micrófono: cada vez que se entra, si falta el permiso,
// aparece la ventana que explica para qué es y lo pide.
// Con `activo` en false no pide nada; pide en cuanto pasa a true.
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { usePermisoMicrofonoGlobal } from '../../context/PermisoMicrofonoContext';

export function usePedirMicrofono(activo = true) {
  const { pedirSiFalta } = usePermisoMicrofonoGlobal();
  useFocusEffect(
    useCallback(() => {
      if (activo) pedirSiFalta();
    }, [activo, pedirSiFalta])
  );
}
