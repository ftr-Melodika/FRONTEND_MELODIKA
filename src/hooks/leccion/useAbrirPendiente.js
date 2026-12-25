// Archivo: src/hooks/leccion/useAbrirPendiente.js
// Abre una clase pendiente desde cualquier parte (la franja de Inicio, las notificaciones, el aviso al pasar
// de curso). También le avisa al backend (posponer), así no se la recuerda de nuevo apenas se vuelve.
import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useServicioLecciones } from '../useServicios';
import { cursoAprobado } from '../../utils/leccion/cursos';

export function useAbrirPendiente(perfilId, navigation) {
  const leccionesService = useServicioLecciones();
  const queryClient = useQueryClient();

  // `antesDeNavegar`: para cerrar la ventana desde la que se pidió, justo antes de cambiar de pantalla
  return useCallback(async ({ cursoId, leccionId }, antesDeNavegar) => {
    // El curso de la clase (desde la caché si ya se vio): hace falta la clase entera y sus compañeras
    const mapa = await queryClient.fetchQuery({
      queryKey: ['mapa', perfilId, cursoId],
      queryFn: () => leccionesService.obtenerMapa(perfilId, cursoId),
    });
    const leccion = mapa.lecciones.find((l) => l.id === leccionId);
    if (!leccion) throw new Error('No encontramos esa clase. Buscala en su curso.');
    await leccionesService.posponerPendiente(perfilId, leccionId);
    antesDeNavegar?.();
    navigation.navigate('Leccion', {
      leccion,
      cursoId,
      cursoYaCompletado: cursoAprobado(mapa.curso),
      totalLecciones: mapa.lecciones.length,
      lecciones: mapa.lecciones,
    });
  }, [queryClient, perfilId, leccionesService, navigation]);
}
