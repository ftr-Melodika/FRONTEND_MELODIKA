// Archivo: src/components/leccion/ventanas/ModalTerminando.js
// Lo que se ve mientras se guarda el progreso al terminar una clase: una ruedita y "Terminando clase".
// Es una capa sobre la pantalla (no un Modal nativo) que tapa todo y se come los toques, para que
// no se pueda disparar un segundo envío. Si el guardado falla, la misma capa muestra el error con los botones
// "Reintentar" y "Cerrar": así el aviso se ve en todas las plataformas, también en la vista a pantalla completa.
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/Button';
import { FUENTE_TITULO } from '../../../theme/fuentes';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

export function ModalTerminando({ visible, error = null, onReintentar, onCerrar }) {
  if (!visible && !error) return null;
  return (
    <View style={styles.fondo} accessibilityViewIsModal accessibilityLiveRegion="polite">
      <View style={styles.tarjeta}>
        {error ? (
          <>
            <Text style={styles.texto}>No se pudo guardar tu progreso</Text>
            <Text style={styles.detalle}>{error}</Text>
            <View style={styles.botones}>
              <Button title="Cerrar" variant="secondary" onPress={onCerrar} style={styles.boton} />
              <Button title="Reintentar" onPress={onReintentar} style={styles.boton} />
            </View>
          </>
        ) : (
          <>
            <ActivityIndicator size="large" color={COLORES.lila} />
            <Text style={styles.texto}>Terminando clase</Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(8,6,28,0.8)', alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 100 },
  tarjeta: { minWidth: 220, paddingVertical: 22, paddingHorizontal: 30, borderRadius: 22, alignItems: 'center', gap: 12, backgroundColor: COLORES.tarjeta, borderWidth: 1.5, borderColor: 'rgba(178,140,255,0.6)' },
  texto: { color: '#fff', fontSize: 18, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center' },
  detalle: { color: 'rgba(255,255,255,0.85)', fontSize: 14, textAlign: 'center', maxWidth: 360 },
  botones: { flexDirection: 'row', gap: 12, marginTop: 4 },
  boton: { minWidth: 130 },
});
