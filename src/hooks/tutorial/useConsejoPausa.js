// Archivo: src/hooks/tutorial/useConsejoPausa.js
// "Tocá la pantalla para pausar": se muestra una sola vez, la primera vez que un perfil nuevo entra a una
// clase con mástil (vista inmersiva). Al crear el perfil se guarda una marca en el celular (ver
// TutorialContext) y se borra al cerrar el consejo. La clase de muestra del tutorial también la borra,
// porque ya explica la pausa.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const claveDe = (perfilId) => `consejoPausa:${perfilId}`;

export function marcarConsejoPausa(perfilId) {
  return AsyncStorage.setItem(claveDe(perfilId), '1').catch(() => {});
}

export function olvidarConsejoPausa(perfilId) {
  return AsyncStorage.removeItem(claveDe(perfilId)).catch(() => {});
}

// `activo`: la clase está en la vista inmersiva. Mientras `visible`, la práctica queda en pausa.
export function useConsejoPausa(perfilId, activo) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!activo || !perfilId) return undefined;
    let cancelado = false;
    AsyncStorage.getItem(claveDe(perfilId))
      .then((marca) => {
        if (!cancelado && marca) setVisible(true);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [activo, perfilId]);

  const cerrar = useCallback(() => {
    setVisible(false);
    if (perfilId) olvidarConsejoPausa(perfilId);
  }, [perfilId]);

  return { visible: visible && activo, cerrar };
}
