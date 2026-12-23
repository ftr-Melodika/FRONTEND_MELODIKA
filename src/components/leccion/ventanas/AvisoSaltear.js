// Archivo: src/components/leccion/ventanas/AvisoSaltear.js
// Cartelito chico arriba a la izquierda de la vista inmersiva: aparece cuando la práctica ya se puede
// saltear (a los 20 s; en los cambios, a los 2 min o tras 5 pasadas falladas). No tapa el mástil y se
// puede cerrar. Saltear también está en el menú de pausa.
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Button } from '../../ui/Button';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

export function AvisoSaltear({ onSaltear, onCerrar, saltando, left }) {
  return (
    <View style={[styles.cartel, { left }]} accessibilityLiveRegion="polite">
      <Text style={styles.texto}>¿Te está costando?</Text>
      <Button title="Saltear (sin XP)" variant="secondary" tamano="chico" onPress={onSaltear} loading={saltando} style={styles.boton} textStyle={styles.botonTexto} />
      <TouchableOpacity onPress={onCerrar} style={styles.cerrar} accessibilityRole="button" accessibilityLabel="Cerrar el aviso de saltear">
        <Text style={styles.cerrarTexto}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  cartel: {
    position: 'absolute', top: 8, zIndex: 20, flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingLeft: 12, paddingRight: 4, paddingVertical: 4, borderRadius: 20,
    backgroundColor: 'rgba(43,38,96,0.92)', borderWidth: 1, borderColor: COLORES.lila,
  },
  texto: { color: '#fff', fontSize: 13, fontWeight: '600' },
  boton: { width: 'auto', marginVertical: 0, minHeight: 32, paddingVertical: 4, paddingHorizontal: 12 },
  botonTexto: { fontSize: 13 },
  cerrar: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  cerrarTexto: { color: 'rgba(255,255,255,0.8)', fontSize: 15 },
});
