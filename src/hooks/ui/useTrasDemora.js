// Archivo: src/hooks/ui/useTrasDemora.js
// false al aparecer y true cuando pasan `ms`. Para lo que se ofrece recién después de un rato
// (por ejemplo, "Saltear" en las prácticas). Si la pantalla se va antes, el temporizador se cancela.
import { useEffect, useState } from 'react';

export function useTrasDemora(ms) {
  const [pasoElTiempo, setPasoElTiempo] = useState(false);

  useEffect(() => {
    const espera = setTimeout(() => setPasoElTiempo(true), ms);
    return () => clearTimeout(espera);
  }, [ms]);

  return pasoElTiempo;
}
