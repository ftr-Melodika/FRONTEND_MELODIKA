// Archivo: src/components/home/AvisoNotificaciones.js
// El aviso de Inicio: aparece solo si hay solicitudes de amistad pendientes y, al tocarlo, abre Solicitudes.
// Mientras carga o si falla no se muestra: la campanita de arriba ya avisa.
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Icono } from '../icono/Icono';
import { textoNotificaciones } from '../../utils/inicio';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

// `estado`: lo que arma useInicio ({ cargando, error, cantidad })
export function AvisoNotificaciones({ estado, onAbrir }) {
  if (estado.cargando || estado.error || !(estado.cantidad > 0)) return null;

  return (
    <TouchableOpacity
      style={styles.aviso}
      onPress={onAbrir}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityHint="Abre tus solicitudes y amigos"
    >
      <View style={styles.campana}>
        <Icono nombre="campana" tamano={20} />
        <View style={styles.punto} />
      </View>
      <Text style={styles.texto} numberOfLines={2}>{textoNotificaciones(estado.cantidad)}</Text>
      <Icono nombre="adelante" tamano={16} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  aviso: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 14, marginBottom: 14,
    borderRadius: 16, borderWidth: 1, borderColor: COLORES.lila, backgroundColor: 'rgba(178, 140, 255, 0.18)',
  },
  campana: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  punto: { position: 'absolute', top: 4, right: 4, width: 10, height: 10, borderRadius: 5, backgroundColor: '#ff4d67', borderWidth: 1, borderColor: '#fff' },
  texto: { flex: 1, color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
