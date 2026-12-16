// Archivo: src/hooks/social/useInvitacionLink.js
// Captura los links melodika://invitar/<token>. Al llegar uno, primero se elige qué perfil está usando
// el celular y recién después se muestra la invitación (nunca se usa el último perfil sin preguntar).
// La invitación queda esperando hasta esa elección (también si la app se cierra en el medio). Si se
// cierra la sesión, se descarta para que no la abra la cuenta que entre después.
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { extraerTokenInvitacion, hayQueVolverAElegirPerfil } from '../../utils/social/invitaciones';

const CLAVE = 'invitacionPendiente';

// La invitación que está esperando a que se elija el perfil
let pendiente = null;

function descartarPendiente() {
  pendiente = null;
  AsyncStorage.removeItem(CLAVE).catch(() => {});
}

// La llaman las pantallas donde se elige el perfil: devuelve el token que esperaba (o null) y lo da por usado
export function tomarInvitacionPendiente() {
  const token = pendiente;
  if (token) descartarPendiente();
  return token;
}

export function useInvitacionLink({ navigationRef, navegacionLista, haySesion }) {
  // true: llegó un link y todavía no se revisó si hay que llevar a la elección de perfil
  const [llegada, setLlegada] = useState(false);

  // Solo al pasar de "con sesión" a "sin sesión" (logout): al abrir la app sin sesión el token se conserva
  const habiaSesion = useRef(haySesion);
  useEffect(() => {
    if (habiaSesion.current && !haySesion) {
      setLlegada(false);
      descartarPendiente();
    }
    habiaSesion.current = haySesion;
  }, [haySesion]);

  const recibir = useCallback((token) => {
    pendiente = token;
    setLlegada(true);
  }, []);

  const guardar = useCallback((token) => {
    recibir(token);
    AsyncStorage.setItem(CLAVE, token).catch(() => {});
  }, [recibir]);

  // Link con el que se abrió la app, links que llegan con la app abierta y un token pendiente anterior
  useEffect(() => {
    let activo = true;
    (async () => {
      const inicial = extraerTokenInvitacion(await Linking.getInitialURL());
      if (!activo) return;
      if (inicial) return guardar(inicial);
      const guardado = await AsyncStorage.getItem(CLAVE).catch(() => null);
      if (activo && guardado) recibir(guardado);
    })();

    const suscripcion = Linking.addEventListener('url', ({ url }) => {
      const nuevo = extraerTokenInvitacion(url);
      if (nuevo) guardar(nuevo);
    });
    return () => { activo = false; suscripcion.remove(); };
  }, [guardar, recibir]);

  // Con sesión: si no se está eligiendo perfil, se lleva ahí. Sin sesión se espera: después del
  // inicio de sesión la app ya arranca en la elección de perfil.
  useEffect(() => {
    if (!llegada || !navegacionLista || !haySesion || !navigationRef.isReady()) return;
    setLlegada(false);
    const pantallas = navigationRef.getRootState()?.routes.map((ruta) => ruta.name) ?? [];
    if (pendiente && hayQueVolverAElegirPerfil(pantallas)) {
      navigationRef.reset({ index: 0, routes: [{ name: 'SelectUser' }] });
    }
  }, [llegada, navegacionLista, haySesion, navigationRef]);
}
