// Archivo: src/components/form/BarraTeclado.js
// Franja pegada arriba del teclado del iPhone: muestra lo que se está escribiendo y un botón "Listo"
// para cerrarlo. En horizontal el teclado tapa el campo, y en los de varios renglones no hay otra
// forma de bajarlo. Ya la incluye Background; cada Modal con campos tiene que sumar la suya.
// En Android y web no hace nada.
import { useContext, useSyncExternalStore } from 'react';
import { Keyboard, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useAlturaTeclado } from '../../hooks/ui/useAlturaTeclado';
import { ALTO_BARRA_TECLADO, leerCampoActivo, suscribirCampoActivo, vistaDelCampo } from '../../utils/campoActivo';
import { Text } from '../ui/Texto';

const MARGEN = 8;

function Barra() {
  const campo = useSyncExternalStore(suscribirCampoActivo, leerCampoActivo);
  const alturaTeclado = useAlturaTeclado();
  // No useSafeAreaInsets: Background también se usa fuera de la navegación (la carga del arranque),
  // donde no hay márgenes disponibles y ese hook corta la app
  const insets = useContext(SafeAreaInsetsContext);
  if (!campo || alturaTeclado === 0) return null;
  const { texto, vacio } = vistaDelCampo(campo);

  // En horizontal la isla o el notch quedan a un costado, justo a la altura de la franja:
  // se achica la franja entera para que no pase por debajo
  return (
    <View style={[styles.barra, { bottom: alturaTeclado, left: Math.max(insets?.left ?? 0, MARGEN), right: Math.max(insets?.right ?? 0, MARGEN) }]}>
      {/* Si no entra, se corta el principio: lo último que se escribió queda a la vista */}
      <Text style={[styles.texto, vacio && styles.pista]} numberOfLines={1} ellipsizeMode="head">{texto}</Text>
      <TouchableOpacity style={styles.listo} onPress={Keyboard.dismiss} accessibilityRole="button" accessibilityLabel="Cerrar el teclado">
        <Text style={styles.listoTexto}>Listo</Text>
      </TouchableOpacity>
    </View>
  );
}

export function BarraTeclado() {
  return Platform.OS === 'ios' ? <Barra /> : null;
}

const styles = StyleSheet.create({
  barra: { position: 'absolute', height: ALTO_BARRA_TECLADO, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 16, paddingRight: 4, backgroundColor: '#fff', borderWidth: 1, borderColor: '#b28cff', borderRadius: 12 },
  texto: { flex: 1, color: '#111122', fontSize: 15 },
  pista: { color: 'rgba(17,17,34,0.5)' },
  listo: { height: '100%', justifyContent: 'center', paddingHorizontal: 12 },
  listoTexto: { color: '#4c52d9', fontSize: 16, fontWeight: 'bold' },
});
