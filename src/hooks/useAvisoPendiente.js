// Archivo: src/hooks/useAvisoPendiente.js
// El aviso de Inicio que recuerda una clase pendiente (salteada, o de cejilla que no salió).
// "Vamos" abre esa clase; "Más tarde" la vuelve a recordar dentro de unas clases. Las dos le avisan al
// backend (posponer), así el aviso no reaparece apenas se vuelve a Inicio sin haberla terminado.
import { useCallback } from 'react';
import { usePendientes, useActualizarAlEnfocar } from './useConsultas';
import { useServicioLecciones } from './useServicios';
import { useAccion } from './ui/useAccion';
import { useAbrirPendiente } from './leccion/useAbrirPendiente';
import { pendienteParaAvisar, preguntaDePendiente } from '../utils/leccion/cursos';

export function useAvisoPendiente(perfilId, navigation) {
  const leccionesService = useServicioLecciones();
  const abrirPendiente = useAbrirPendiente(perfilId, navigation);
  const consulta = usePendientes(perfilId);
  useActualizarAlEnfocar(consulta);
  // Si la consulta falla, simplemente no hay aviso: no es algo que la persona haya pedido ver
  const pendiente = pendienteParaAvisar(consulta.data);
  const { enCurso, error, ejecutar } = useAccion();

  const vamos = useCallback(
    () => ejecutar(() => abrirPendiente(pendiente), { clave: 'vamos' }),
    [ejecutar, abrirPendiente, pendiente],
  );

  const masTarde = useCallback(
    () => ejecutar(() => leccionesService.posponerPendiente(perfilId, pendiente.leccionId), { clave: 'masTarde' }),
    [ejecutar, leccionesService, perfilId, pendiente],
  );

  return { pendiente, pregunta: preguntaDePendiente(pendiente), vamos, masTarde, enCurso, error };
}
