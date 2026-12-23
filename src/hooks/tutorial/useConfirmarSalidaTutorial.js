// Archivo: src/hooks/tutorial/useConfirmarSalidaTutorial.js
// Mientras `activo`, salir de esta pantalla (gesto de volver de iPhone, "← Volver", el "atrás" de la navegación o
// ir a otra pantalla desde el menú) no sale de una: pregunta "¿Salir del tutorial?". Si confirma, el tutorial
// termina y recién ahí se hace la salida que se había frenado.
// `activo` tiene que ser verdadero solo si en esta pantalla hay algo del tutorial a la vista que muestre la
// pregunta (un cartelito o una tarjeta): si no, la salida quedaría frenada sin pregunta.
import { useEffect, useRef } from 'react';
import { useNavigation, usePreventRemove, useRoute } from '@react-navigation/native';
import { useTutorial } from './useTutorial';

export function useConfirmarSalidaTutorial(activo) {
  const navigation = useNavigation();
  const { key: rutaId } = useRoute();
  const { pedirSalir } = useTutorial();
  const salidaFrenada = useRef(null);

  usePreventRemove(activo, ({ data }) => {
    pedirSalir(() => {
      salidaFrenada.current = data.action;
    });
  });

  // Confirmó: con el tutorial ya terminado (y la pantalla sin freno), se hace la salida que se había pedido.
  // Se espera un instante para que la navegación sepa que esta pantalla ya no frena la salida. Si mientras
  // tanto la pantalla ya se fue por otro lado (ej. la clase de muestra vuelve sola al terminar el tutorial),
  // no se repite.
  useEffect(() => {
    if (activo || !salidaFrenada.current) return undefined;
    const accion = salidaFrenada.current;
    salidaFrenada.current = null;
    const espera = setTimeout(() => {
      const sigueAca = navigation.getState()?.routes?.some((r) => r.key === rutaId);
      if (sigueAca) navigation.dispatch(accion);
    }, 0);
    return () => clearTimeout(espera);
  }, [activo, navigation, rutaId]);
}
