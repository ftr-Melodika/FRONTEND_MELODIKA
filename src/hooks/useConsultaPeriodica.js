// Archivo: src/hooks/useConsultaPeriodica.js
// Repite una consulta mientras la pantalla está visible y la app en primer plano, sin apilar pedidos.
// Al volver del segundo plano consulta enseguida, para ponerse al día.
import { useCallback, useEffect, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { consultarEncadenado } from '../utils/consultaPeriodica';
import { useAppActiva } from './ui/useAppActiva';

// consultar(vigente): si vigente() es false al llegar la respuesta, hay que descartarla.
export function useConsultaPeriodica(activo, ms, consultar) {
  const appActiva = useAppActiva();
  // En una ref: que cambie la función no tiene que reiniciar la espera
  const actual = useRef(consultar);
  actual.current = consultar;
  const estuvoEnSegundoPlano = useRef(false);

  useEffect(() => {
    if (!appActiva) estuvoEnSegundoPlano.current = true;
  }, [appActiva]);

  useFocusEffect(
    useCallback(() => {
      if (!activo || !appActiva) return undefined;
      const yaMismo = estuvoEnSegundoPlano.current;
      estuvoEnSegundoPlano.current = false;
      return consultarEncadenado((vigente) => actual.current(vigente), ms, { yaMismo });
    }, [activo, appActiva, ms])
  );
}
