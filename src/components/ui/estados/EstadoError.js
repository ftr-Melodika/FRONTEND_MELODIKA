// Archivo: src/components/ui/estados/EstadoError.js
// Cuando algo no se pudo cargar: el motivo y un botón para volver a pedirlo. Mientras reintenta, el botón
// muestra la ruedita. Sin onReintentar (cuando reintentar no cambiaría nada) va solo el motivo.
import { View, StyleSheet } from 'react-native';
import { Button } from '../Button';
import { COLORES } from '../../../theme/colores';
import { Text } from '../Texto';

const MENSAJE_GENERICO = 'No pudimos cargar esto. Revisá tu conexión.';

export function EstadoError({ mensaje, onReintentar, reintentando = false, style }) {
  return (
    <View style={[styles.contenedor, style]} accessibilityLiveRegion="polite">
      <Text style={styles.mensaje}>{mensaje || MENSAJE_GENERICO}</Text>
      {!!onReintentar && (
        <Button title="Reintentar" variant="secondary" onPress={onReintentar} loading={reintentando} style={styles.boton} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 16, paddingHorizontal: 20 },
  mensaje: { color: COLORES.rosa, fontSize: 15, textAlign: 'center' },
  boton: { width: 180, minHeight: 44, paddingVertical: 8 },
});
