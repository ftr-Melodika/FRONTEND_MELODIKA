// Archivo: src/hooks/useAvisoPendiente.js
// El aviso de Inicio que recuerda una clase pendiente (salteada, o de cejilla que no salió).
// "Vamos" abre esa clase; "Más tarde" la vuelve a recordar dentro de unas clases. Las dos le avisan al
// backend (posponer), así el aviso no reaparece apenas se vuelve a Inicio sin haberla terminado.
import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { usePendientes, useActualizarAlEnfocar } from './useConsultas';
import { useServicioLecciones } from './useServicios';
import { useAccion } from './ui/useAccion';
import { cursoAprobado, pendienteParaAvisar, preguntaDePendiente } from '../utils/leccion/cursos';

export function useAvisoPendiente(perfilId, navigation) {
  const leccionesService = useServicioLecciones();
  const queryClient = useQueryClient();
  const consulta = usePendientes(perfilId);
  useActualizarAlEnfocar(consulta);
  // Si la consulta falla, simplemente no hay aviso: no es algo que la persona haya pedido ver
  const pendiente = pendienteParaAvisar(consulta.data);
  const { enCurso, error, ejecutar } = useAccion();

  const vamos = useCallback(() => ejecutar(async () => {
    const { cursoId, leccionId } = pendiente;
    // El curso de la clase (desde la caché si ya se vio): hace falta la clase entera y sus compañeras
    const mapa = await queryClient.fetchQuery({
      queryKey: ['mapa', perfilId, cursoId],
      queryFn: () => leccionesService.obtenerMapa(perfilId, cursoId),
    });
    const leccion = mapa.lecciones.find((l) => l.id === leccionId);
    if (!leccion) throw new Error('No encontramos esa clase. Buscala en su curso.');
    await leccionesService.posponerPendiente(perfilId, leccionId);
    navigation.navigate('Leccion', {
      leccion,
      cursoId,
      cursoYaCompletado: cursoAprobado(mapa.curso),
      totalLecciones: mapa.lecciones.length,
      lecciones: mapa.lecciones,
    });
  }, { clave: 'vamos' }), [ejecutar, pendiente, queryClient, perfilId, leccionesService, navigation]);

  const masTarde = useCallback(
    () => ejecutar(() => leccionesService.posponerPendiente(perfilId, pendiente.leccionId), { clave: 'masTarde' }),
    [ejecutar, leccionesService, perfilId, pendiente],
  );

  return { pendiente, pregunta: preguntaDePendiente(pendiente), vamos, masTarde, enCurso, error };
}
