// Archivo: src/components/tutorial/ManitoTutorial.js
// La manito que late sobre lo iluminado en los pasos del tutorial que piden tocarlo (en vez de un texto).
// No responde a los toques: el toque llega al botón que está abajo.
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Text } from '../ui/Texto';

export const TAM_MANITO = 40;
const SALTO = 8; // Cuánto sube y baja
const MEDIO_CICLO_MS = 450;

// hueco: { x, y, ancho, alto } de lo iluminado. pantalla: { ancho, alto }
export function ManitoTutorial({ hueco, pantalla }) {
  const latido = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animacion = Animated.loop(
      Animated.sequence([
        Animated.timing(latido, { toValue: 1, duration: MEDIO_CICLO_MS, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(latido, { toValue: 0, duration: MEDIO_CICLO_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );
    animacion.start();
    return () => animacion.stop();
  }, [latido]);

  // La punta del dedo apenas adentro del borde de abajo de lo iluminado, sin salirse de la pantalla
  const left = Math.min(Math.max(0, hueco.x + hueco.ancho / 2 - TAM_MANITO / 2), pantalla.ancho - TAM_MANITO);
  const top = Math.min(hueco.y + hueco.alto - TAM_MANITO * 0.35, pantalla.alto - TAM_MANITO);
  const translateY = latido.interpolate({ inputRange: [0, 1], outputRange: [0, -SALTO] });
  const scale = latido.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] });

  return (
    <View pointerEvents="none" style={[styles.contenedor, { left, top }]}>
      <Animated.View style={{ transform: [{ translateY }, { scale }] }}>
        <Text style={styles.mano} accessibilityLabel="Tocá lo que está iluminado">👆</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { position: 'absolute', width: TAM_MANITO, height: TAM_MANITO, alignItems: 'center', justifyContent: 'center' },
  mano: { fontSize: TAM_MANITO * 0.8, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 6 },
});
