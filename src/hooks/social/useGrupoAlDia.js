// Archivo: src/hooks/social/useGrupoAlDia.js
// Con el chat abierto, vuelve a pedir el detalle del grupo cada tanto: así se ven los permisos,
// miembros, nombre o foto que cambió otra persona. Es más espaciado que los mensajes porque el
// detalle trae la foto del grupo y pesa más.
import { useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';

const MS_REFRESCO = 15000;

// - activo: hay un grupo cargado del que se es miembro.
// - pausado: no pisar los datos (ej. mientras se está editando el grupo).
// - pedir(): devuelve el detalle. Si falla, onError(error).
export function useGrupoAlDia({ activo, pausado, pedir, onDetalle, onError }) {
  // En una ref: abrir o cerrar la edición no tiene que reiniciar el intervalo, y una respuesta que
  // llega con la edición ya abierta se descarta
  const actual = useRef({});
  actual.current = { pausado, pedir, onDetalle, onError };
  const cancelado = useRef(true);

  const refrescar = useCallback(async () => {
    if (actual.current.pausado) return;
    try {
      const detalle = await actual.current.pedir();
      if (!cancelado.current && !actual.current.pausado && detalle) actual.current.onDetalle(detalle);
    } catch (error) {
      if (!cancelado.current) actual.current.onError(error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!activo) return undefined;
      cancelado.current = false;
      const intervalo = setInterval(refrescar, MS_REFRESCO);
      return () => {
        cancelado.current = true;
        clearInterval(intervalo);
      };
    }, [activo, refrescar])
  );

  // Para pedirlo en el momento (ej. el servidor rechazó un mensaje)
  return refrescar;
}
