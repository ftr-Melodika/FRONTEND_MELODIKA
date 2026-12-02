// Archivo: src/context/PermisoMicrofonoContext.js
// El permiso del micrófono para toda la app: sabe si está dado, lo pide (o manda a Ajustes si el
// celular ya no deja preguntar) y muestra la ventana que explica para qué es, sobre cualquier pantalla.
// Si el permiso se da desde esa ventana (o desde los Ajustes a los que manda), la misma ventana mide
// el ruido del lugar unos segundos; mientras tanto nada más usa el micrófono.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import { PermisoMicrofonoModal } from '../components/PermisoMicrofonoModal';

// En web no hay detección de sonido: no hay nada que pedir
const SE_PUEDE_PEDIR = Platform.select({ web: false, default: true });
const SIN_PERMISO = { granted: false, canAskAgain: false };

const PermisoMicrofonoContext = createContext(null);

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
  // La ventana mandó a los Ajustes: si al volver el permiso está dado, se mide
  const esperandoAjustes = useRef(false);

  const empezarMedicion = useCallback(() => {
    setMidiendo(true);
    setMostrarVentana(true);
  }, []);

  const revisar = useCallback(async () => {
    const actual = await leerPermiso();
    setPermiso(actual);
    if (actual.granted && esperandoAjustes.current) {
      esperandoAjustes.current = false;
      empezarMedicion();
    }
    return actual;
  }, [empezarMedicion]);

  // Al abrir la app y al volver de los Ajustes del celular
  useEffect(() => {
    revisar();
    const suscripcion = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') revisar();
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

  // Para las pantallas que usan el micrófono: si falta el permiso, aparece la ventana
  const pedirSiFalta = useCallback(async () => {
    const actual = await revisar();
    if (SE_PUEDE_PEDIR && !actual.granted) setMostrarVentana(true);
  }, [revisar]);

  // Solo esta ventana mide al dar el permiso (la del Inicio usa `solicitar` directo y no mide)
  const permitir = async () => {
    const resultado = await solicitar();
    if (resultado === 'concedido') return empezarMedicion();
    if (resultado === 'ajustes') esperandoAjustes.current = true;
    return setMostrarVentana(false);
  };

  const terminarMedicion = () => {
    setMidiendo(false);
    setMostrarVentana(false);
  };

  // Mientras se mide, para el resto de la app el permiso "se está averiguando" (null): las prácticas
  // esperan y arrancan con el ruido ya medido. La medición usa `concedidoParaMedir`.
  const valor = {
    concedido: permiso && !midiendo ? permiso.granted : null,
    concedidoParaMedir: permiso?.granted ?? null,
    solicitar,
    pedirSiFalta,
    // Para que otras ventanas esperen a que esta se cierre (dos ventanas a la vez no se ven bien)
    ventanaAbierta: mostrarVentana,
  };

  return (
    <PermisoMicrofonoContext.Provider value={valor}>
      {children}
      <PermisoMicrofonoModal
        visible={mostrarVentana}
        irAAjustes={permiso ? !permiso.canAskAgain : false}
        onPermitir={permitir}
        onOmitir={() => setMostrarVentana(false)}
        midiendo={midiendo}
        onFinMedicion={terminarMedicion}
      />
    </PermisoMicrofonoContext.Provider>
  );
}

export function usePermisoMicrofonoGlobal() {
  return useContext(PermisoMicrofonoContext);
}
