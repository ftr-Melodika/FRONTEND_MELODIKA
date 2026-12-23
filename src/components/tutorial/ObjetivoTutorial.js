// Archivo: src/components/tutorial/ObjetivoTutorial.js
// Envuelve algo que el tutorial puede iluminar (el botón del menú, la racha, el curso actual…).
// Se comporta como un View: recibe `style` y `onLayout`. Sin `id` es un View común.
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useTutorial } from '../../hooks/tutorial/useTutorial';

export function ObjetivoTutorial({ id, style, onLayout, children }) {
  const ref = useRef(null);
  const { registrarObjetivo, avisarMovimiento } = useTutorial();

  useEffect(() => {
    if (!id) return undefined;
    return registrarObjetivo(id, ref);
  }, [id, registrarObjetivo]);

  const alAcomodarse = (evento) => {
    onLayout?.(evento);
    if (id) avisarMovimiento();
  };

  // collapsable={false}: en Android, un View que no dibuja nada puede desaparecer y no se podría medir
  return (
    <View ref={ref} collapsable={false} style={style} onLayout={alAcomodarse}>
      {children}
    </View>
  );
}
