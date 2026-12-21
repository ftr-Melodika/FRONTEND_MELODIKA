// Archivo: src/hooks/microfono/captura/usePantallaEnfocada.js
// Saber si lo que escucha se está viendo: la app en primer plano y sin otra pantalla del navegador
// encima. Los modales propios de la pantalla (pausa, permiso, práctica aparte) no la tapan.
// Fuera de una pantalla (por ejemplo, la ventana global del permiso) no hay nada que la tape.
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { NavigationContext } from '@react-navigation/native';

// true mientras la pantalla que lo usa es la que se está viendo
export function usePantallaEnfocada() {
  const navigation = useContext(NavigationContext);
  const [enfocada, setEnfocada] = useState(() => (navigation ? navigation.isFocused() : true));

  useEffect(() => {
    if (!navigation) return undefined;
    setEnfocada(navigation.isFocused());
    const alEnfocar = navigation.addListener('focus', () => setEnfocada(true));
    const alDesenfocar = navigation.addListener('blur', () => setEnfocada(false));
    return () => {
      alEnfocar();
      alDesenfocar();
    };
  }, [navigation]);

  return enfocada;
}

// Llama a `alOcultarse` en el momento en que la app deja el primer plano o la pantalla queda tapada
// (sirve para frenar lo que lleva un reloj). Devuelve una función que dice si ahora está oculta.
export function useAlOcultarse(alOcultarse) {
  const navigation = useContext(NavigationContext);
  const aviso = useRef(alOcultarse);
  aviso.current = alOcultarse;

  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (estado) => {
      if (estado !== 'active') aviso.current();
    });
    const alDesenfocar = navigation?.addListener('blur', () => aviso.current());
    return () => {
      suscripcion.remove();
      alDesenfocar?.();
    };
  }, [navigation]);

  return useCallback(() => AppState.currentState !== 'active' || navigation?.isFocused() === false, [navigation]);
}
