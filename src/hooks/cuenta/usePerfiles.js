// Archivo: src/hooks/cuenta/usePerfiles.js
// Los perfiles de la cuenta, con caché: lo último que se vio aparece al instante y siempre se vuelve a
// pedir al entrar. Crear, editar o borrar un perfil invalida 'perfiles' (ver perfilesService).
import { useQuery } from '@tanstack/react-query';
import { useServicioPerfiles } from '../useServicios';

export const CLAVE_PERFILES = ['perfiles'];

export function usePerfiles() {
  const perfilesService = useServicioPerfiles();
  return useQuery({
    queryKey: CLAVE_PERFILES,
    queryFn: () => perfilesService.obtenerPerfiles(),
    refetchOnMount: 'always',
  });
}
