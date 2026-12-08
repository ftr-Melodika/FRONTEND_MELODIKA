// Archivo: src/components/ui/EstadoError.js
// Cuando algo no se pudo cargar: el motivo y un botón para volver a pedirlo.
import { View, Text, StyleSheet } from 'react-native';
import { Button } from './Button';
import { COLORES } from '../../theme/colores';

const MENSAJE_GENERICO = 'No pudimos cargar esto. Revisá tu conexión.';

export function EstadoError({ mensaje, onReintentar, style }) {
  return (
    <View style={[styles.contenedor, style]}>
      <Text style={styles.mensaje}>{mensaje || MENSAJE_GENERICO}</Text>
      <Button title="Reintentar" variant="secondary" onPress={onReintentar} style={styles.boton} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 16, paddingHorizontal: 20 },
  mensaje: { color: COLORES.rosa, fontSize: 15, textAlign: 'center' },
  boton: { width: 180, minHeight: 44, paddingVertical: 8 },
});
