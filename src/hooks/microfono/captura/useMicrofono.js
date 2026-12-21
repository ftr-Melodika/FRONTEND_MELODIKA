// Archivo: src/hooks/microfono/captura/useMicrofono.js
// Abre el micrófono solo mientras `activo` sea true, la app esté en primer plano y la pantalla se esté
// viendo (si otra pantalla la tapa, se apaga y se retoma al volver).
// Todo se procesa en el celular: el audio no se guarda ni se envía a ningún lado.
import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useAudioStream, setAudioModeAsync } from 'expo-audio';
import { usePermisoMicrofonoGlobal } from '../../../context/permisoMicrofonoBase';
import { usePantallaEnfocada } from './usePantallaEnfocada';
import { crearTurnos } from '../../../utils/musica/microfono/turnosMicrofono';

// Devuelve el estado: 'pausado' | 'iniciando' | 'escuchando' | 'sin-permiso' | 'no-disponible' | 'error'
// Con medicionInicial es la medición del ruido al dar el permiso: la única que escucha mientras dura
export function useMicrofono(onBuffer, activo = true, { medicionInicial = false } = {}) {
  const [estado, setEstado] = useState('pausado');
  const [appActiva, setAppActiva] = useState(AppState.currentState === 'active');

  const enfocada = usePantallaEnfocada();

  const { stream } = useAudioStream({ onBuffer });
  // Las aperturas y cierres van en orden: pausar y reanudar muy rápido no los cruza
  const pedirTurno = useMemo(() => (stream ? crearTurnos(
    () => stream.start(),
    () => {
      try {
        stream.stop();
      } catch {
        // El stream ya pudo haberse liberado al salir de la pantalla
      }
      // En iOS el stream deja el audio en modo grabación y afectaría a los videos
      return setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    },
  ) : null), [stream]);
  // El permiso lo pide la ventana global (PermisoMicrofonoContext): acá solo se respeta
  const permisos = usePermisoMicrofonoGlobal();
  const concedido = medicionInicial ? permisos.concedidoParaMedir : permisos.concedido;

  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (nuevo) => setAppActiva(nuevo === 'active'));
    return () => suscripcion.remove();
  }, []);

  // Solo se usa el micrófono mientras haga falta: nunca en segundo plano ni con otra pantalla encima
  const debeEscuchar = activo && appActiva && enfocada;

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
    setEstado('iniciando');
    const turno = pedirTurno();
    turno.listo
      .then((abierto) => {
        if (abierto && !cancelado) setEstado('escuchando');
      })
      .catch((error) => {
        console.warn('No se pudo iniciar el micrófono:', error);
        if (!cancelado) setEstado('error');
      });

    return () => {
      cancelado = true;
      turno.soltar();
    };
  }, [debeEscuchar, stream, pedirTurno, concedido]);

  return estado;
}
