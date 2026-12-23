// Archivo: src/hooks/useConsultas.js
// Las consultas al backend que usan varias pantallas, con caché (React Query).
// Las claves empiezan con el nombre del dato y siguen con el perfil activo: así se invalidan por grupo.
import { useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useFocusEffect } from '@react-navigation/native';
import { leccionesService } from '../services/aprender/leccionesService';
import { amistadesService } from '../services/social/amistadesService';
import { gruposService } from '../services/social/gruposService';
import { moderacionService } from '../services/social/moderacionService';
import { rankingsService } from '../services/social/rankingsService';
import { cancionesService } from '../services/aprender/cancionesService';
import { perfilesService } from '../services/cuenta/perfilesService';
import { queryClient } from '../api/queryClient';

// Al volver a una pantalla (el navigator no la desmonta) se actualiza solo si los datos ya vencieron
export function useActualizarAlEnfocar({ refetch, isStale }) {
  const stale = useRef(isStale);
  stale.current = isStale;
  const primera = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primera.current) {
        primera.current = false;
        return;
      }
      if (stale.current) refetch();
    }, [refetch])
  );
}

export const useMapa = (perfilId, cursoId) =>
  useQuery({
    queryKey: ['mapa', perfilId, cursoId ?? null],
    queryFn: () => leccionesService.obtenerMapa(perfilId, cursoId),
    enabled: !!perfilId,
  });

export const useResumen = (perfilId) =>
  useQuery({
    queryKey: ['resumen', perfilId],
    queryFn: () => leccionesService.obtenerResumen(perfilId),
    enabled: !!perfilId,
  });

// Las clases pendientes (salteadas o de cejilla que no salió), para el aviso de Inicio
export const usePendientes = (perfilId) =>
  useQuery({
    queryKey: ['pendientes', perfilId],
    queryFn: () => leccionesService.obtenerPendientes(perfilId),
    enabled: !!perfilId,
  });

export const useSolicitudes = (perfilId) =>
  useQuery({
    queryKey: ['solicitudes', perfilId],
    queryFn: () => amistadesService.obtenerSolicitudes(perfilId),
    enabled: !!perfilId,
  });

// La campanita: solo el número de solicitudes recibidas, cada `intervalo` ms mientras la pantalla está
// visible. La clave empieza con 'solicitudes': al invalidar las solicitudes el número también se actualiza.
export const useCantidadSolicitudes = (perfilId, { intervalo = false } = {}) =>
  useQuery({
    queryKey: ['solicitudes', perfilId, 'conteo'],
    queryFn: () => amistadesService.contarSolicitudes(perfilId),
    enabled: !!perfilId,
    refetchInterval: intervalo || false,
  });

export const useAmigos = (perfilId) =>
  useQuery({
    queryKey: ['amigos', perfilId],
    queryFn: () => amistadesService.obtenerAmigos(perfilId),
    enabled: !!perfilId,
  });

// Estas tres muestran cosas que puede cambiar otra persona: vencen enseguida, así se piden de nuevo cada
// vez que se entra (mientras tanto se ve lo último). Traen fotos: quedan solo en memoria.
export const usePerfilSocial = (perfilId, otroId) =>
  useQuery({
    queryKey: ['perfilSocial', perfilId, otroId],
    queryFn: () => amistadesService.obtenerPerfil(perfilId, otroId),
    enabled: !!perfilId && !!otroId,
    staleTime: 0,
  });

// Uno de mis perfiles tal como está guardado (Editar perfil: zurdo y privacidad reales). Se pide cada vez que
// se abre, porque la copia de la sesión puede estar vieja. Trae la foto: queda solo en memoria.
export const usePerfil = (perfilId) =>
  useQuery({
    queryKey: ['perfil', perfilId],
    queryFn: () => perfilesService.obtenerPerfil(perfilId),
    enabled: !!perfilId,
    staleTime: 0,
  });

// Quién invita con ese link: { perfil, relacion }
export const useInvitacionRecibida = (perfilId, token) =>
  useQuery({
    queryKey: ['invitacionRecibida', perfilId, token],
    queryFn: () => amistadesService.resolverInvitacion(perfilId, token),
    enabled: !!perfilId && !!token,
    staleTime: 0,
  });

// Mi link de invitación: { token, url }
export const useMiInvitacion = (perfilId) =>
  useQuery({
    queryKey: ['miInvitacion', perfilId],
    queryFn: () => amistadesService.obtenerInvitacion(perfilId),
    enabled: !!perfilId,
    staleTime: 0,
  });

// Al generar un link nuevo: reemplaza al guardado sin que una lectura en curso lo pise
export async function guardarMiInvitacion(perfilId, invitacion) {
  const queryKey = ['miInvitacion', perfilId];
  await queryClient.cancelQueries({ queryKey });
  queryClient.setQueryData(queryKey, invitacion);
}

// Las personas bloqueadas por la cuenta. Vence enseguida: se pide de nuevo cada vez que se abre la lista.
export const useBloqueados = (perfilId) =>
  useQuery({
    queryKey: ['bloqueados', perfilId],
    queryFn: () => moderacionService.bloqueados(perfilId),
    enabled: !!perfilId,
    staleTime: 0,
  });

// Al desbloquear: sale de la lista en el momento, sin esperar a que se vuelva a pedir
export const quitarDeBloqueados = (perfilId, personaId) =>
  queryClient.setQueryData(['bloqueados', perfilId], (actuales) => actuales?.filter((p) => p.id !== personaId));

// `intervalo` (ms): la lista se vuelve a pedir sola mientras la pantalla está a la vista (para ver mensajes nuevos)
export const useMisGrupos = (perfilId, texto = '', { intervalo = false } = {}) =>
  useQuery({
    queryKey: ['misGrupos', perfilId, texto],
    queryFn: () => gruposService.misGrupos(perfilId, texto),
    enabled: !!perfilId,
    // Mientras se busca otro texto queda la lista anterior (solo si es del mismo perfil)
    placeholderData: (anterior, consulta) => (consulta?.queryKey[1] === perfilId ? anterior : undefined),
    refetchInterval: intervalo || false,
  });

export const useMisRankings = (perfilId) =>
  useQuery({
    queryKey: ['rankings', perfilId],
    queryFn: () => rankingsService.misRankings(perfilId),
    enabled: !!perfilId,
  });

export const useRankingGrupo = (perfilId, grupoId) =>
  useQuery({
    queryKey: ['rankingGrupo', perfilId, grupoId],
    queryFn: () => rankingsService.deGrupo(perfilId, grupoId),
    enabled: !!perfilId && !!grupoId,
  });

const STALE_CATALOGO_MS = 5 * 60 * 1000; // El catálogo de canciones casi no cambia

export const useCanciones = () =>
  useQuery({
    queryKey: ['canciones'],
    queryFn: cancionesService.listar,
    staleTime: STALE_CATALOGO_MS,
  });

export const useCancion = (id) =>
  useQuery({
    queryKey: ['cancion', id],
    queryFn: () => cancionesService.obtener(id),
    enabled: !!id,
    staleTime: STALE_CATALOGO_MS,
  });

// Los ids de las canciones favoritas del perfil activo. Si el pedido falla, no hay favoritas que mostrar.
export const useFavoritasCanciones = (perfilId) =>
  useQuery({
    queryKey: ['cancionesFavoritas', perfilId],
    queryFn: () => cancionesService.favoritas(perfilId),
    enabled: !!perfilId,
  });

// Las estrellas de cada canción del perfil activo ({ id: 1 a 3 }). Si falla, todas se ven sin estrellas.
export const useEstrellasCanciones = (perfilId) =>
  useQuery({
    queryKey: ['cancionesEstrellas', perfilId],
    queryFn: () => cancionesService.estrellas(perfilId),
    enabled: !!perfilId,
  });

// El mensaje de error de una consulta, solo si no hay nada para mostrar (con datos viejos no se molesta)
export const mensajeError = (consulta) => (consulta.isError && consulta.data === undefined ? consulta.error.message : null);

// true si falló la última actualización pero quedan datos viejos en pantalla
export const datosDesactualizados = (consulta) => consulta.isError && consulta.data !== undefined;

export const TEXTO_DATOS_DESACTUALIZADOS = 'No pudimos actualizar. Estás viendo lo último que se cargó.';
