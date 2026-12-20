// Archivo: src/hooks/tutorial/useTutorial.js
// El tutorial de bienvenida desde cualquier pantalla: fase, paso actual y cómo avanzar (ver TutorialContext)
import { useContext } from 'react';
import { TutorialContext } from '../../context/TutorialContext';

export function useTutorial() {
  const tutorial = useContext(TutorialContext);
  if (!tutorial) throw new Error('useTutorial se usa adentro de TutorialProvider (App.js)');
  return tutorial;
}
