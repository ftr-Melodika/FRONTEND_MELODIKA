// Archivo: src/components/avisos/EstadoError.js
// El formato único para "no se pudo cargar": el mensaje (ya traducido por utils/errorUtils.js) y el botón
// "Reintentar". Mientras reintenta, el botón muestra la ruedita para que se note que está haciendo algo.
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';

export function EstadoError({ mensaje, onReintentar, reintentando = false, style }) {
  if (!mensaje) return null;
  return (
    <View style={[styles.caja, style]} accessibilityLiveRegion="polite">
      <Text style={styles.texto}>{mensaje}</Text>
      {!!onReintentar && (
        <Button title="Reintentar" variant="secondary" onPress={onReintentar} loading={reintentando} style={styles.boton} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 12, gap: 6 },
  texto: { color: '#ffb3bd', fontSize: 15, textAlign: 'center', maxWidth: 420 },
  boton: { width: 'auto', minWidth: 160, alignSelf: 'center' },
});
