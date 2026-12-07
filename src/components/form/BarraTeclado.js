// Archivo: src/components/form/BarraTeclado.js
// Franja pegada arriba del teclado del iPhone: muestra lo que se está escribiendo y un botón "Listo"
// para cerrarlo. En horizontal el teclado tapa el campo, y en los de varios renglones no hay otra
// forma de bajarlo. Ya la incluye Background; cada Modal con campos tiene que sumar la suya.
// En Android y web no hace nada.
import { useSyncExternalStore } from 'react';
import { Keyboard, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlturaTeclado } from '../../hooks/ui/useAlturaTeclado';
import { ALTO_BARRA_TECLADO, leerCampoActivo, suscribirCampoActivo, vistaDelCampo } from '../../utils/campoActivo';

function Barra() {
  const campo = useSyncExternalStore(suscribirCampoActivo, leerCampoActivo);
  const alturaTeclado = useAlturaTeclado();
  const insets = useSafeAreaInsets();
  if (!campo || alturaTeclado === 0) return null;
  const { texto, vacio } = vistaDelCampo(campo);

  return (
    <View style={[styles.barra, { bottom: alturaTeclado, paddingLeft: Math.max(insets.left, 16), paddingRight: Math.max(insets.right, 16) }]}>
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
  barra: { position: 'absolute', left: 0, right: 0, height: ALTO_BARRA_TECLADO, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#111122', borderTopWidth: 1, borderTopColor: '#b28cff' },
  texto: { flex: 1, color: '#fff', fontSize: 15 },
  pista: { color: 'rgba(255,255,255,0.6)' },
  listo: { height: '100%', justifyContent: 'center', paddingHorizontal: 12 },
  listoTexto: { color: '#b28cff', fontSize: 16, fontWeight: 'bold' },
});
