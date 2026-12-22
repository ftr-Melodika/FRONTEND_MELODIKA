// Archivo: src/components/perfil/TarjetaOpcion.js
// Una tarjeta grande con ícono, título y una línea de detalle, para las opciones de Mi perfil.
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Icono, COLORES_ICONO } from '../icono/Icono';
import { Text } from '../ui/Texto';

export function TarjetaOpcion({ icono, acento = COLORES_ICONO.violeta, titulo, detalle, onPress }) {
  return (
    <TouchableOpacity style={styles.tarjeta} onPress={onPress} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel={titulo} accessibilityHint={detalle}>
      <View style={styles.icono}>
        <Icono nombre={icono} tamano={26} acento={acento} />
      </View>
      <View style={styles.textos}>
        <Text style={styles.titulo} numberOfLines={1}>{titulo}</Text>
        {!!detalle && <Text style={styles.detalle} numberOfLines={2}>{detalle}</Text>}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 12, paddingHorizontal: 14,
    borderRadius: 18, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  icono: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  textos: { flex: 1, minWidth: 0 },
  titulo: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  detalle: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2 },
});
