// Archivo: src/components/canciones/OpcionesCancion.js
// Una opción entre dos o más, como botones (por ejemplo "Con capo" / "Sin capo").
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Text } from '../ui/Texto';

export function OpcionesCancion({ opciones, valor, onCambiar }) {
  return (
    <View style={styles.opciones}>
      {opciones.map((o) => (
        <TouchableOpacity
          key={o.titulo}
          style={[styles.opcion, valor === o.valor && styles.opcionActiva]}
          onPress={() => onCambiar(o.valor)}
          activeOpacity={0.8}
          accessibilityRole="radio"
          accessibilityState={{ selected: valor === o.valor }}
        >
          <Text style={styles.opcionTexto}>{o.titulo}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcion: { minHeight: 48, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.3)' },
  opcionActiva: { backgroundColor: '#4c52d9' },
  opcionTexto: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
