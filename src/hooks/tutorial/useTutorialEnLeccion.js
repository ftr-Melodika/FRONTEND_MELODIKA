// Archivo: src/hooks/tutorial/useTutorialEnLeccion.js
// El tutorial de bienvenida adentro de una clase: qué cartelitos dibujar según el paso de la clase
// (la teoría usa los de la barra lateral; la práctica, los suyos) y el botón "atrás" de Android, que
// mientras dura el tutorial pregunta si salir de él en vez de salir de la clase. Lo mismo al salir de la pantalla
// de otra forma (gesto de volver de iPhone, "← Volver", el menú): ver useConfirmarSalidaTutorial.
import { useEffect } from 'react';
import { BackHandler } from 'react-native';
import { useTutorial } from './useTutorial';
import { useConfirmarSalidaTutorial } from './useConfirmarSalidaTutorial';
import { ESCENAS, esEscenaDeClase } from '../../utils/tutorial/pasos';

// `pasoLeccion`: 'video' | 'teoria' | 'practica'. Devuelve la escena para <CapaTutorial>.
// `irAPractica` (opcional): si el tutorial ya explica la práctica y la clase sigue en la teoría (se tocó
// "Siguiente" en el cartelito y no en la clase), la clase pasa sola a la práctica: si no, no habría cartelito a
// la vista y la pantalla quedaría libre a mitad del tutorial.
// `terminada` (opcional): la clase ya terminó (se ve el cierre, sin cartelitos). Si el tutorial seguía adentro
// (ej. se afinaron las 6 cuerdas antes de leer el último cartelito), pasa directo a la tarjeta final, y la salida
// ya no se frena: si no, la persona quedaría trabada sin pregunta a la vista.
export function useTutorialEnLeccion(pasoLeccion, { irAPractica, terminada = false } = {}) {
  const { paso, pedirSalir, irAlFinal } = useTutorial();
  const enLaClase = esEscenaDeClase(paso?.escena);
  useConfirmarSalidaTutorial(enLaClase && !terminada);

  useEffect(() => {
    if (terminada && enLaClase) irAlFinal();
  }, [terminada, enLaClase, irAlFinal]);

  const tutorialEnPractica = paso?.escena === ESCENAS.PRACTICA;
  useEffect(() => {
    if (tutorialEnPractica && pasoLeccion !== 'practica') irAPractica?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tutorialEnPractica, pasoLeccion]);

  useEffect(() => {
    if (!enLaClase || terminada) return undefined;
    const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
      pedirSalir();
      return true;
    });
    return () => suscripcion.remove();
  }, [enLaClase, terminada, pedirSalir]);

  return pasoLeccion === 'practica' ? ESCENAS.PRACTICA : ESCENAS.LECCION;
}
