// Archivo: src/hooks/tutorial/useTutorialEnLeccion.js
// El tutorial de bienvenida adentro de una clase: qué cartelitos dibujar según el paso de la clase
// (la teoría usa los de la barra lateral; la práctica, los suyos) y el botón "atrás" de Android, que
// mientras dura el tutorial pregunta si salir de él en vez de salir de la clase.
import { useEffect } from 'react';
import { BackHandler } from 'react-native';
import { useTutorial } from './useTutorial';
import { ESCENAS, esEscenaDeClase } from '../../utils/tutorial/pasos';

// `pasoLeccion`: 'video' | 'teoria' | 'practica'. Devuelve la escena para <CapaTutorial>.
export function useTutorialEnLeccion(pasoLeccion) {
  const { paso, pedirSalir } = useTutorial();
  const enLaClase = esEscenaDeClase(paso?.escena);

  useEffect(() => {
    if (!enLaClase) return undefined;
    const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
      pedirSalir();
      return true;
    });
    return () => suscripcion.remove();
  }, [enLaClase, pedirSalir]);

  return pasoLeccion === 'practica' ? ESCENAS.PRACTICA : ESCENAS.LECCION;
}
