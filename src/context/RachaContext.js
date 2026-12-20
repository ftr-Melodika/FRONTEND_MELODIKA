// Archivo: src/context/RachaContext.js
// Contexto global para poder disparar la animación de racha (AnimacionRacha)
// desde cualquier pantalla de la app, no solo desde LeccionScreen.
import React, { createContext, useState, useCallback, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { AnimacionRacha } from '../components/perfil/AnimacionRacha';

export const RachaContext = createContext(null);

const SIN_ANIMACION = { visible: false, rachaAnterior: 0, rachaActual: 0 };

export const RachaProvider = ({ children }) => {
  const [animacion, setAnimacion] = useState(SIN_ANIMACION);

  // En Android el desenfoque solo funciona sobre lo que está dentro de un BlurTargetView:
  // envuelve toda la app para que la animación de racha la pueda desenfocar de fondo.
  const objetivoBlur = useRef(null);

  const mostrarRacha = useCallback((rachaAnterior, rachaActual) => {
    setAnimacion({ visible: true, rachaAnterior, rachaActual });
  }, []);

  const ocultarRacha = useCallback(() => setAnimacion(SIN_ANIMACION), []);

  // Siempre el mismo objeto: mostrar u ocultar la animación no redibuja a quienes usan useRacha()
  const valor = useMemo(() => ({ mostrarRacha }), [mostrarRacha]);

  return (
    <RachaContext.Provider value={valor}>
      <BlurTargetView ref={objetivoBlur} style={styles.app}>
        {children}
      </BlurTargetView>
      <AnimacionRacha
        visible={animacion.visible}
        rachaAnterior={animacion.rachaAnterior}
        rachaActual={animacion.rachaActual}
        onAnimationFinished={ocultarRacha}
        blurTarget={objetivoBlur}
      />
    </RachaContext.Provider>
  );
};

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },
});
