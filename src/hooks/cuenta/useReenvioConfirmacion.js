// Archivo: src/hooks/cuenta/useReenvioConfirmacion.js
// Reenvío del mail de confirmación, con una espera entre envíos: Supabase limita cuántos manda
// y el backend responde igual aunque no haya salido ninguno.
import { useEffect, useState } from 'react';
import { useServicioAuth } from '../useServicios';

const SEGUNDOS_ESPERA = 60;
const MENSAJE_ENVIADO = 'Si hay una cuenta sin confirmar con ese email, te mandamos otro correo. Revisá también el spam.';

export function useReenvioConfirmacion(email) {
  const authService = useServicioAuth();
  const [enviando, setEnviando] = useState(false);
  const [segundos, setSegundos] = useState(0); // Lo que falta para poder reenviar otra vez
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    if (segundos <= 0) return undefined;
    const espera = setTimeout(() => setSegundos(segundos - 1), 1000);
    return () => clearTimeout(espera);
  }, [segundos]);

  const reenviar = async () => {
    setEnviando(true);
    setResultado(null);
    try {
      const mensaje = await authService.reenviarConfirmacion(email);
      setResultado(mensaje || MENSAJE_ENVIADO);
      setSegundos(SEGUNDOS_ESPERA);
    } catch (error) {
      // Si falló, se puede reintentar enseguida
      setResultado(error.message);
    } finally {
      setEnviando(false);
    }
  };

  return { reenviar, enviando, segundos, resultado };
}
