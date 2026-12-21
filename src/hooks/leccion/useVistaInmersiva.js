// Archivo: src/hooks/leccion/useVistaInmersiva.js
// Vista inmersiva de la práctica: la intro se ve una vez, el menú de pausa se abre al tocar la pantalla
// (o con "atrás" de Android) y el cartelito de saltear aparece cuando la práctica avisa que ya se puede.
import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

// Mientras la práctica no avise otra cosa: no se ofrece saltear abajo y el menú no lo bloquea
const SIN_SALTEO = { disponible: false, menuBloqueado: false };

// `inmersiva`: el paso actual es una práctica con mástil. `esPrimero`: es lo primero de la clase (la intro
// solo va ahí). `terminada`: ya hay cierre de lección.
export function useVistaInmersiva({ inmersiva, esPrimero, terminada }) {
  const [introHecha, setIntroHecha] = useState(false);
  const [pausado, setPausado] = useState(false);
  // Sube cada vez que se toca Reiniciar: PracticeStep vuelve a empezar la consigna en la que estaba
  const [reinicios, setReinicios] = useState(0);
  // Lo que avisa la práctica (ver VistaLeccionContext): si ya se puede saltear y si el menú lo bloquea
  const [salteo, setSalteo] = useState(SIN_SALTEO);
  const [avisoSaltearCerrado, setAvisoSaltearCerrado] = useState(false);

  const mostrarIntro = inmersiva && esPrimero && !introHecha;
  const jugando = inmersiva && !mostrarIntro && !terminada;

  // El botón "atrás" de Android abre la pausa (y la cierra si ya estaba abierta) en vez de salir de golpe
  useEffect(() => {
    if (!jugando) {
      setPausado(false);
      return undefined;
    }
    const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
      setPausado((abierto) => !abierto);
      return true;
    });
    return () => suscripcion.remove();
  }, [jugando]);

  // El cartelito de saltear va arriba a la izquierda (el título está centrado). Cerrado, vuelve a aparecer en la próxima consigna que se pueda saltear
  useEffect(() => {
    if (!salteo.disponible) setAvisoSaltearCerrado(false);
  }, [salteo.disponible]);

  return {
    mostrarIntro, jugando, introHecha, setIntroHecha, pausado, setPausado, reinicios, setReinicios,
    salteo, setSalteo, avisoSaltearCerrado, setAvisoSaltearCerrado,
  };
}
