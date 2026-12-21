// Archivo: src/components/ui/tarjetas/TarjetaVidrio.js
// La tarjeta semitransparente de los formularios de cuenta y de perfil.
import { View, StyleSheet, Dimensions } from 'react-native';

const FRACCION_ANCHA = 0.94;

// Por defecto es angosta y centrada (inicio de sesión y registro); `ancha` ocupa casi toda la pantalla
export function TarjetaVidrio({ ancha = false, style, children }) {
  const medidas = ancha
    ? [styles.ancha, { width: Math.round(Dimensions.get('window').width * FRACCION_ANCHA) }]
    : styles.angosta;
  return <View style={[styles.tarjeta, medidas, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  tarjeta: { alignSelf: 'center', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 25, borderColor: 'rgba(255, 255, 255, 0.2)', borderWidth: 1 },
  ancha: { paddingVertical: 18, paddingHorizontal: 28, marginVertical: 18 },
  angosta: { width: '70%', maxWidth: 560, paddingVertical: 12, paddingHorizontal: 25 },
});
