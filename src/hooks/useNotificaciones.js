// Archivo: src/hooks/useNotificaciones.js
// Lo que muestra la ventana de la campanita: solicitudes de amistad, grupos con mensajes sin ver y clases
// pendientes. Sale de las mismas consultas (y caché) que las pantallas de cada cosa. También, el número que
// se ve sobre la campanita.
import {
  useSolicitudes, useCantidadSolicitudes, useMisGrupos, usePendientes, useActualizarAlEnfocar, mensajeError,
} from './useConsultas';
import { useGruposVistos } from './social/useGruposVistos';
import { armarNotificaciones, contarNotificaciones } from '../utils/inicio';

const INTERVALO_SOLICITUDES_MS = 30000;
const INTERVALO_GRUPOS_MS = 15000;

// Se actualiza al volver a la pantalla y, mientras está a la vista, cada tanto. Si algo falla, no se cuenta.
export function useCantidadNotificaciones(perfilId, { enfocada }) {
  const solicitudes = useCantidadSolicitudes(perfilId, { intervalo: enfocada ? INTERVALO_SOLICITUDES_MS : false });
  const grupos = useMisGrupos(perfilId, '', { intervalo: enfocada ? INTERVALO_GRUPOS_MS : false });
  const pendientes = usePendientes(perfilId);
  useActualizarAlEnfocar(solicitudes);
  useActualizarAlEnfocar(grupos);
  useActualizarAlEnfocar(pendientes);
  const vistos = useGruposVistos(perfilId, grupos.data);
  return contarNotificaciones({
    cantidadSolicitudes: solicitudes.data, grupos: grupos.data, vistos, pendientes: pendientes.data,
  });
}

export function useNotificaciones(perfilId) {
  const solicitudes = useSolicitudes(perfilId);
  const grupos = useMisGrupos(perfilId, '');
  const pendientes = usePendientes(perfilId);
  const vistos = useGruposVistos(perfilId, grupos.data);
  const consultas = [solicitudes, grupos, pendientes];
  const conError = consultas.find((consulta) => mensajeError(consulta));

  return {
    lista: armarNotificaciones({
      cantidadSolicitudes: solicitudes.data?.recibidas?.length,
      grupos: grupos.data,
      vistos,
      pendientes: pendientes.data,
    }),
    cargando: consultas.some((consulta) => consulta.isPending),
    error: conError ? mensajeError(conError) : null,
    reintentando: consultas.some((consulta) => consulta.isFetching),
    reintentar: () => consultas.forEach((consulta) => consulta.refetch()),
  };
}
