// Archivo: src/components/leccion/practica/AvisoCambios.js
// En una práctica de cambios de acordes (ver utils/leccion/cambios.js): cuántas pasadas limpias van
// y, un rato, el aviso de lo último que pasó (pasada limpia, cambio lento o acorde que no sonó bien).
// En la vista inmersiva va compacto, en una sola línea.
import { View, StyleSheet } from 'react-native';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

export function AvisoCambios({ pasadasLimpias, pasadasNecesarias, aviso, reinicio, compacto = false }) {
  return (
    <View style={[styles.caja, compacto && styles.cajaCompacta]}>
      <Text
        style={[styles.pasadas, compacto && styles.textoCompacto]}
        accessibilityLabel={`Pasadas limpias: ${pasadasLimpias} de ${pasadasNecesarias}`}
      >
        Pasadas limpias: {pasadasLimpias} de {pasadasNecesarias}  •  Cada cambio en 3 s o menos, sin errores
      </Text>
      {!!aviso && (
        <Text style={[styles.aviso, reinicio ? styles.avisoMal : styles.avisoBien, compacto && styles.textoCompacto]} numberOfLines={1} accessibilityLiveRegion="polite">
          {aviso}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { alignItems: 'center', gap: 2, marginBottom: 4 },
  cajaCompacta: { marginBottom: 0 },
  pasadas: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  aviso: { fontSize: 14, fontWeight: 'bold' },
  avisoBien: { color: COLORES.verde },
  avisoMal: { color: COLORES.rosa },
  textoCompacto: { fontSize: 12 },
});
