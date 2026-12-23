// Archivo: src/hooks/microfono/useMicrofonoEnInicio.js
// El permiso del micrófono en Inicio: la primera vez que se llega, se pregunta (con un perfil nuevo, al
// terminar el tutorial: Inicio lo deja inactivo mientras tanto). `bienvenida` es el paso "Tocá cualquier
// cuerda" del tutorial (con guitarra), que escucha: lo vuelve a pedir si falta (salvo que se acabe de preguntar).
// Devuelve true cuando ese paso ya se puede mostrar (con o sin permiso: él mismo avisa si no
// puede escuchar). Nunca junto con la ventana del permiso: dos ventanas a la vez no se ven bien.
import { useEffect, useState } from 'react';
import { usePermisoMicrofonoGlobal } from '../../context/permisoMicrofonoBase';

export function useMicrofonoEnInicio({ activo, bienvenida }) {
  const { pedirPrimeraVez, pedirSiFalta, ventanaOcupada } = usePermisoMicrofonoGlobal();
  const [revisado, setRevisado] = useState(false);

  useEffect(() => {
    if (!activo) return undefined;
    let cancelado = false;
    const revisar = async () => {
      const preguntoRecien = await pedirPrimeraVez();
      if (!preguntoRecien && bienvenida && !cancelado) await pedirSiFalta();
    };
    revisar()
      .catch(() => {})
      .finally(() => {
        if (!cancelado) setRevisado(true);
      });
    return () => {
      cancelado = true;
      setRevisado(false);
    };
  }, [activo, bienvenida, pedirPrimeraVez, pedirSiFalta]);

  return activo && bienvenida && revisado && !ventanaOcupada;
}
