// Archivo: src/components/avisos/Toast.js
// El cartelito que aparece unos segundos abajo de la pantalla y se va solo ("Solicitud aceptada").
// No se come los toques: se puede seguir usando la pantalla mientras está.
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const COLOR_POR_TIPO = { exito: COLORES.verde, error: COLORES.rosa, info: COLORES.lila };
const DURACION_ANIMACION_MS = 200;

export function Toast({ toast }) {
  const opacidad = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast) return;
    opacidad.setValue(0);
    Animated.timing(opacidad, { toValue: 1, duration: DURACION_ANIMACION_MS, useNativeDriver: true }).start();
  }, [toast, opacidad]);

  if (!toast) return null;
  const color = COLOR_POR_TIPO[toast.tipo] || COLOR_POR_TIPO.info;
  return (
    <Animated.View style={[styles.caja, { opacity: opacidad, borderColor: color }]} pointerEvents="none" accessibilityLiveRegion="polite">
      <Text style={[styles.punto, { color }]}>●</Text>
      <Text style={styles.texto}>{toast.texto}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  caja: { position: 'absolute', bottom: 24, alignSelf: 'center', maxWidth: 520, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 24, borderWidth: 1.5, backgroundColor: COLORES.tarjeta, zIndex: 1000, elevation: 60 },
  punto: { fontSize: 10 },
  texto: { color: '#fff', fontSize: 15, fontWeight: '600', flexShrink: 1 },
});
