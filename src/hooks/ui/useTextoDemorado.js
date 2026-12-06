// Archivo: src/hooks/ui/useTextoDemorado.js
// El texto recién cuando se deja de escribir un momento: para no pedirle al servidor con cada letra.
import { useEffect, useState } from 'react';

const MS_DEMORA = 350;

export function useTextoDemorado(texto, ms = MS_DEMORA) {
  const [demorado, setDemorado] = useState(texto);

  useEffect(() => {
    const espera = setTimeout(() => setDemorado(texto), ms);
    return () => clearTimeout(espera);
  }, [texto, ms]);

  return demorado;
}
