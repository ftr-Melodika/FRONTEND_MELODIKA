// Archivo: src/hooks/cuenta/useTerminos.js
// Si la cuenta con sesión ya aceptó los términos vigentes, y cómo aceptarlos. Lo usa AppNavigator para no
// dejar pasar a la app antes (ni a las cuentas nuevas ni a las que ya existían, también las de Google).
import { useContext, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../../context/AuthContext';
import { terminosService } from '../../services/cuenta/terminosService';
import { useAccion } from '../ui/useAccion';
import { useAvisos } from '../useAvisos';
import { ESTADOS_TERMINOS, claveTerminos, decidirTerminos } from '../../utils/cuenta/terminos';

export function useTerminos() {
  const { userToken, userData } = useContext(AuthContext);
  const cuentaId = userToken ? userData?.id : undefined;
  const { mostrarAlerta } = useAvisos();
  const queryClient = useQueryClient();
  const clave = ['terminos', cuentaId];

  // Lo guardado en el celular, junto con la cuenta a la que corresponde (para no usar el de otra)
  const [leido, setLeido] = useState({});
  useEffect(() => {
    if (!cuentaId) return undefined;
    let activo = true;
    AsyncStorage.getItem(claveTerminos(cuentaId))
      .catch(() => null)
      .then((valor) => { if (activo) setLeido({ cuentaId, aceptados: !!valor }); });
    return () => { activo = false; };
  }, [cuentaId]);

  const consulta = useQuery({
    queryKey: clave,
    queryFn: terminosService.obtenerEstado,
    enabled: !!cuentaId,
    // Se pregunta al abrir la app. Con una respuesta ya a la vista no se vuelve a pedir solo (sacaría a
    // la persona de lo que está haciendo); sin respuesta, se reintenta al volver internet
    staleTime: Infinity,
    refetchOnReconnect: (query) => (query.state.data === undefined ? 'always' : false),
  });

  const aceptados = consulta.data?.aceptados;
  useEffect(() => {
    if (!cuentaId || aceptados === undefined) return;
    const clavePropia = claveTerminos(cuentaId);
    (aceptados ? AsyncStorage.setItem(clavePropia, '1') : AsyncStorage.removeItem(clavePropia)).catch(() => {});
    setLeido({ cuentaId, aceptados });
  }, [cuentaId, aceptados]);

  const { ocupado: aceptando, ejecutar } = useAccion();
  const aceptar = () => ejecutar(async () => {
    try {
      const estado = await terminosService.aceptar(consulta.data.versionVigente);
      queryClient.setQueryData(clave, estado);
    } catch (error) {
      if (error.status !== 409) return mostrarAlerta('No pudimos guardar tu aceptación', error.message);
      mostrarAlerta('Los términos cambiaron', 'Revisalos y volvé a aceptarlos.');
      await consulta.refetch();
    }
  });

  return {
    estado: cuentaId
      ? decidirTerminos({
          datos: consulta.data,
          guardado: leido.cuentaId === cuentaId ? leido.aceptados : undefined,
          fallo: consulta.isError,
        })
      // Sin sesión (o con una guardada sin el id de la cuenta) no hay nada que pedir
      : ESTADOS_TERMINOS.PASAR,
    mensajeError: consulta.error?.message,
    reintentar: consulta.refetch,
    aceptando,
    aceptar,
  };
}
