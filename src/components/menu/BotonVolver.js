// Archivo: src/components/menu/BotonVolver.js
// Botón "← Volver" que va a la derecha del encabezado en las pantallas que se abren desde otra.
import { Icono } from '../icono/Icono';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';

export function BotonVolver({ onPress, style }) {
  return (
    <TouchableOpacity
      style={[styles.boton, style]}
      onPress={onPress}
      activeOpacity={0.7}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel="Volver"
    >
      <Icono nombre="volver" tamano={18} />
      <Text style={styles.texto}>Volver</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  boton: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  texto: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});
