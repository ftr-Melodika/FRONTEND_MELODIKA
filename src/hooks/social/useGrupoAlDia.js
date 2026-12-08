// Archivo: src/hooks/social/useGrupoAlDia.js
// Con el chat abierto, vuelve a pedir el detalle del grupo cada tanto: así se ven los permisos,
// miembros, nombre o foto que cambió otra persona. Es más espaciado que los mensajes porque el
// detalle trae la foto del grupo y pesa más.
import { useCallback, useRef } from 'react';
import { useConsultaPeriodica } from '../useConsultaPeriodica';

const MS_REFRESCO = 15000;
const siempreVigente = () => true;

// - activo: hay un grupo cargado del que se es miembro.
// - pausado: no pisar los datos (ej. mientras se está editando el grupo).
// - pedir(): devuelve el detalle. Si falla, onError(error).
export function useGrupoAlDia({ activo, pausado, pedir, onDetalle, onError }) {
  // En una ref: abrir o cerrar la edición no tiene que reiniciar la espera, y una respuesta que
  // llega con la edición ya abierta se descarta
  const actual = useRef({});
  actual.current = { pausado, pedir, onDetalle, onError };

  const refrescar = useCallback(async (vigente = siempreVigente) => {
    if (actual.current.pausado) return;
    try {
      const detalle = await actual.current.pedir();
      if (vigente() && !actual.current.pausado && detalle) actual.current.onDetalle(detalle);
    } catch (error) {
      if (vigente()) actual.current.onError(error);
    }
  }, []);

  useConsultaPeriodica(activo, MS_REFRESCO, refrescar);

  // Para pedirlo en el momento (ej. el servidor rechazó un mensaje)
  return useCallback(() => refrescar(), [refrescar]);
}
