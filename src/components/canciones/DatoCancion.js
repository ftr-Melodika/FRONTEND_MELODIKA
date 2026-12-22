// Archivo: src/components/canciones/DatoCancion.js
// Los datos de la ficha de una canción (tempo, capo, nivel) y el corazón para marcarla como favorita.
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Text } from '../ui/Texto';

export function DatoCancion({ etiqueta, valor }) {
  return (
    <View style={styles.dato}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Text style={styles.valor}>{valor}</Text>
    </View>
  );
}

// Al lado de los datos: el corazón para marcar o desmarcar la canción como favorita
export function DatoFavorita({ favorita, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.dato, styles.favorita]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={favorita ? 'Quitar de favoritas' : 'Marcar como favorita'}
      accessibilityState={{ selected: favorita }}
    >
      <Text style={styles.etiqueta}>Favorita</Text>
      <Text style={[styles.corazon, favorita && styles.corazonActivo]}>{favorita ? '♥' : '♡'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  dato: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.3)' },
  etiqueta: { color: 'rgba(255,255,255,0.65)', fontSize: 12, fontWeight: '600' },
  valor: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  favorita: { alignItems: 'center' },
  corazon: { color: 'rgba(255,255,255,0.85)', fontSize: 22, lineHeight: 22 },
  corazonActivo: { color: '#ffb3bd' },
});
