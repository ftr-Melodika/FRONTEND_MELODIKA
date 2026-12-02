// Archivo: src/hooks/usePantallaEnfocada.js
// true mientras la pantalla que lo usa es la que se está viendo (no quedó tapada por otra del navegador).
// Fuera de una pantalla (por ejemplo, la ventana global del permiso) siempre es true.
import { useContext, useEffect, useState } from 'react';
import { NavigationContext } from '@react-navigation/native';

export function usePantallaEnfocada() {
  const navigation = useContext(NavigationContext);
  const [enfocada, setEnfocada] = useState(navigation ? navigation.isFocused() : true);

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
