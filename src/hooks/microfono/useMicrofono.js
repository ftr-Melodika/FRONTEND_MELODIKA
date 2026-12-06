// Archivo: src/hooks/microfono/useMicrofono.js
// Abre el micrófono mientras `activo` sea true y la app esté en primer plano.
// Todo se procesa en el celular: el audio no se guarda ni se envía a ningún lado.
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useAudioStream, setAudioModeAsync } from 'expo-audio';
import { usePermisoMicrofonoGlobal } from '../../context/PermisoMicrofonoContext';

// Devuelve el estado: 'pausado' | 'iniciando' | 'escuchando' | 'sin-permiso' | 'no-disponible' | 'error'
// Con medicionInicial es la medición del ruido al dar el permiso: la única que escucha mientras dura
export function useMicrofono(onBuffer, activo = true, { medicionInicial = false } = {}) {
  const [estado, setEstado] = useState('pausado');
  const [appActiva, setAppActiva] = useState(AppState.currentState === 'active');

  const { stream } = useAudioStream({ onBuffer });
  // El permiso lo pide la ventana global (PermisoMicrofonoContext): acá solo se respeta
  const permisos = usePermisoMicrofonoGlobal();
  const concedido = medicionInicial ? permisos.concedidoParaMedir : permisos.concedido;

  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (nuevo) => setAppActiva(nuevo === 'active'));
    return () => suscripcion.remove();
  }, []);

  // Solo se usa el micrófono mientras haga falta: nunca en segundo plano
  const debeEscuchar = activo && appActiva;

  useEffect(() => {
    if (!debeEscuchar) {
      setEstado('pausado');
      return undefined;
    }
    // En web, expo-audio no captura el micrófono y devuelve un stream nulo
    if (!stream) {
      setEstado('no-disponible');
      return undefined;
    }
    // null: todavía se está averiguando
    if (concedido === null) {
      setEstado('iniciando');
      return undefined;
    }
    if (!concedido) {
      setEstado('sin-permiso');
      return undefined;
    }

    let cancelado = false;
    let iniciado = false;

    const detener = () => {
      try {
        stream.stop();
      } catch {
        // El stream ya pudo haberse liberado al salir de la pantalla
      }
      // En iOS el stream deja el audio en modo grabación y afectaría a los videos
      setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    };

    (async () => {
      setEstado('iniciando');
      try {
        await stream.start();
        iniciado = true;
        if (cancelado) {
          detener();
          return;
        }
        setEstado('escuchando');
      } catch (error) {
        console.warn('No se pudo iniciar el micrófono:', error);
        if (!cancelado) setEstado('error');
      }
    })();

    return () => {
      cancelado = true;
      if (iniciado) detener();
    };
  }, [debeEscuchar, stream, concedido]);

  return estado;
}
