// Archivo: src/components/avisos/BannerSinConexion.js
// El cartel de arriba que aparece en cualquier pantalla mientras el celular no tiene internet. Ocupa su propia
// franja (la pantalla se corre hacia abajo): flotando encima tapaba el título.
// Cuando vuelve la conexión desaparece y las pantallas abiertas se recargan solas (ver api/queryClient.js).
import { useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useConexion } from '../../hooks/useConexion';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

export const TEXTO_SIN_CONEXION = 'Sin conexión a internet. Lo que veas puede estar desactualizado.';

export function BannerSinConexion() {
  const hayConexion = useConexion();
  // Va fuera de la navegación, donde puede no haber SafeAreaProvider: sin él, margen 0
  const margenArriba = useContext(SafeAreaInsetsContext)?.top ?? 0;
  if (hayConexion) return null;
  return (
    <View style={[styles.caja, { paddingTop: margenArriba + 4 }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={styles.texto}>{TEXTO_SIN_CONEXION}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { alignItems: 'center', paddingBottom: 4, paddingHorizontal: 16, backgroundColor: COLORES.amarillo },
  texto: { color: COLORES.tarjeta, fontSize: 13, fontWeight: 'bold' },
});
