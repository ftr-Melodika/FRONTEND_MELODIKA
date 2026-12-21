// Archivo: src/context/PermisoMicrofonoContext.js
// El permiso del micrófono para toda la app: sabe si está dado, lo pide (o manda a Ajustes si el
// celular ya no deja preguntar) y muestra la ventana que explica para qué es, sobre cualquier pantalla.
// Se pregunta la primera vez que se llega a Inicio y, si no se dio, otra vez antes de empezar algo
// que escucha. Si se da en ese segundo momento (desde la ventana o desde los Ajustes a los que manda),
// la misma ventana mide el ruido del lugar unos segundos; mientras tanto nada más usa el micrófono.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import { PermisoMicrofonoModal } from '../components/microfono/PermisoMicrofonoModal';
import { PermisoMicrofonoContext } from './permisoMicrofonoBase';
import { useVencimientoRuido } from '../hooks/microfono/captura/useRuidoAmbiente';

// En web no hay detección de sonido: no hay nada que pedir
const SE_PUEDE_PEDIR = Platform.select({ web: false, default: true });
const SIN_PERMISO = { granted: false, canAskAgain: false };
// Marca de que ya se hizo la pregunta de la primera vez en este celular
const CLAVE_RESPONDIDO = 'permisoMicrofonoRespondido';
// En iOS, abrir otra ventana mientras esta se cierra puede dejar la segunda sin aparecer
const MS_CIERRE_VENTANA = 400;

async function leerPermiso() {
  if (!SE_PUEDE_PEDIR) return SIN_PERMISO;
  const { granted, canAskAgain } = await getRecordingPermissionsAsync().catch(() => SIN_PERMISO);
  return { granted, canAskAgain };
}

export function PermisoMicrofonoProvider({ children }) {
  // null mientras se averigua
  const [permiso, setPermiso] = useState(null);
  const [mostrarVentana, setMostrarVentana] = useState(false);
  const [midiendo, setMidiendo] = useState(false);
  // true desde que se abre la ventana hasta que terminó de cerrarse
  const [ventanaOcupada, setVentanaOcupada] = useState(false);
  // La ventana abierta es la de la primera vez que se pregunta
  const esPrimerPedido = useRef(false);
  // La ventana mandó a los Ajustes: si al volver el permiso está dado, se mide
  const esperandoAjustes = useRef(false);
  // Hay que abrir la medición apenas se termine de cerrar lo que haya abierto
  const [porMedir, setPorMedir] = useState(false);

  const empezarMedicion = useCallback(() => {
    setMidiendo(true);
    setMostrarVentana(true);
  }, []);

  const revisar = useCallback(async () => {
    const actual = await leerPermiso();
    setPermiso(actual);
    if (actual.granted && esperandoAjustes.current) {
      esperandoAjustes.current = false;
      // Desde ya nadie más usa el micrófono y se cierran las ventanas que lo esperaban; la de medir
      // se abre después, porque dos a la vez no se ven bien en iPhone
      setMidiendo(true);
      setPorMedir(true);
    }
    return actual;
  }, []);

  useEffect(() => {
    if (!porMedir) return undefined;
    const espera = setTimeout(() => {
      setPorMedir(false);
      setMostrarVentana(true);
    }, MS_CIERRE_VENTANA);
    return () => clearTimeout(espera);
  }, [porMedir]);

  // La medición del ruido vence si la app estuvo un buen rato afuera (no es parte del permiso:
  // vive en useRuidoAmbiente; se engancha acá porque este proveedor está siempre montado)
  useVencimientoRuido();

  // Al abrir la app y al volver de los Ajustes del celular
  useEffect(() => {
    revisar();
    const suscripcion = AppState.addEventListener('change', (estado) => {
      if (estado !== 'active') return;
      // Si volvió de los Ajustes sin dar el permiso, ya no se mide: aparecería más tarde, en cualquier pantalla
      revisar().finally(() => {
        esperandoAjustes.current = false;
      });
    });
    return () => suscripcion.remove();
  }, [revisar]);

  // Abre el cartel del sistema o, si el celular ya no deja preguntar, los Ajustes de Melodika.
  // Devuelve 'yaEstaba' | 'concedido' | 'negado' | 'ajustes'
  const solicitar = useCallback(async () => {
    const actual = await leerPermiso();
    if (actual.granted || !SE_PUEDE_PEDIR) {
      setPermiso(actual);
      return 'yaEstaba';
    }
    if (actual.canAskAgain) {
      await requestRecordingPermissionsAsync().catch(() => {});
      const nuevo = await revisar();
      return nuevo.granted ? 'concedido' : 'negado';
    }
    setPermiso(actual);
    await Linking.openSettings().catch(() => {});
    return 'ajustes';
  }, [revisar]);

  useEffect(() => {
    if (mostrarVentana) {
      setVentanaOcupada(true);
      return undefined;
    }
    const espera = setTimeout(() => setVentanaOcupada(false), MS_CIERRE_VENTANA);
    return () => clearTimeout(espera);
  }, [mostrarVentana]);

  // La pregunta de la primera vez (la hace Inicio, ver useMicrofonoEnInicio). Devuelve si abrió la ventana.
  const pedirPrimeraVez = useCallback(async () => {
    if (!SE_PUEDE_PEDIR) return false;
    // Si no se puede leer la marca, no se insiste: se pedirá antes de algo que escuche
    if (await AsyncStorage.getItem(CLAVE_RESPONDIDO).catch(() => '1')) return false;
    const actual = await revisar();
    if (actual.granted || !actual.canAskAgain) return false;
    esPrimerPedido.current = true;
    setMostrarVentana(true);
    return true;
  }, [revisar]);

  // Para las pantallas que usan el micrófono: si falta el permiso, aparece la ventana
  const pedirSiFalta = useCallback(async () => {
    const actual = await revisar();
    if (SE_PUEDE_PEDIR && !actual.granted) setMostrarVentana(true);
  }, [revisar]);

  // Devuelve si la ventana que se está respondiendo era la de la primera vez, y deja la marca
  const responderPrimerPedido = () => {
    const era = esPrimerPedido.current;
    esPrimerPedido.current = false;
    if (era) AsyncStorage.setItem(CLAVE_RESPONDIDO, '1').catch(() => {});
    return era;
  };

  const permitir = async () => {
    // La primera vez no se mide: todavía no se está por tocar nada
    const primerPedido = responderPrimerPedido();
    const resultado = await solicitar();
    if (resultado === 'concedido' && !primerPedido) return empezarMedicion();
    if (resultado === 'ajustes') esperandoAjustes.current = true;
    return setMostrarVentana(false);
  };

  const omitir = () => {
    responderPrimerPedido();
    setMostrarVentana(false);
  };

  const terminarMedicion = () => {
    setMidiendo(false);
    setMostrarVentana(false);
  };

  // Mientras se mide, para el resto de la app el permiso "se está averiguando" (null): las prácticas
  // esperan y arrancan con el ruido ya medido. La medición usa `concedidoParaMedir`.
  // Con useMemo, quienes lo usan (prácticas, riff, ritmo, Inicio) solo se redibujan si cambió algo de esto
  const concedido = permiso && !midiendo ? permiso.granted : null;
  const concedidoParaMedir = permiso?.granted ?? null;
  // false: el celular ya no deja preguntar y solo queda ir a los Ajustes
  const puedePreguntar = permiso?.canAskAgain ?? false;
  // Incluye el render en el que recién se pide abrirla, para que nada se abra a la vez
  const ocupada = mostrarVentana || ventanaOcupada || porMedir;
  const valor = useMemo(
    () => ({ concedido, concedidoParaMedir, puedePreguntar, pedirSiFalta, pedirPrimeraVez, ventanaOcupada: ocupada }),
    [concedido, concedidoParaMedir, puedePreguntar, pedirSiFalta, pedirPrimeraVez, ocupada],
  );

  return (
    <PermisoMicrofonoContext.Provider value={valor}>
      {children}
      <PermisoMicrofonoModal
        visible={mostrarVentana}
        irAAjustes={permiso ? !permiso.canAskAgain : false}
        onPermitir={permitir}
        onOmitir={omitir}
        midiendo={midiendo}
        onFinMedicion={terminarMedicion}
      />
    </PermisoMicrofonoContext.Provider>
  );
}
