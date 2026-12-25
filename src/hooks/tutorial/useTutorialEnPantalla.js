// Archivo: src/hooks/tutorial/useTutorialEnPantalla.js
// Lo que Inicio y Cursos hacen igual con el tutorial: abrir la clase de muestra, y darlo por terminado si se
// vuelve con el tutorial todavía en la clase (se salió de ella sin terminarlo).
import { useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { esEscenaDeClase } from '../../utils/tutorial/pasos';

export function useTutorialEnPantalla(tutorial, navigation) {
  const escenaTutorial = useRef(null);
  escenaTutorial.current = tutorial.paso?.escena ?? null;
  const { terminar } = tutorial;
  useFocusEffect(
    useCallback(() => {
      if (esEscenaDeClase(escenaTutorial.current)) terminar();
    }, [terminar])
  );

  // Sin guitarra: la clase de muestra, donde siguen los cartelitos
  const verClaseMuestra = () => {
    tutorial.avanzar();
    navigation.navigate('ClaseMuestra');
  };

  return { verClaseMuestra };
}
