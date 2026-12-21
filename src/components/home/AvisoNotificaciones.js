// Archivo: src/components/home/AvisoNotificaciones.js
// El bloque de notificaciones de Inicio: solo avisa cuántas solicitudes de amistad hay y, al tocarlo, abre Solicitudes.
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Icono } from '../icono/Icono';
import { EstadoError } from '../ui/estados/EstadoError';
import { ListaSkeleton } from '../ui/estados/Skeleton';
import { textoNotificaciones } from '../../utils/inicio';
import { COLORES } from '../../theme/colores';

// `estado`: lo que arma useInicio ({ cargando, error, reintentar, reintentando, cantidad })
export function AvisoNotificaciones({ estado, onAbrir }) {
  if (estado.cargando) return <ListaSkeleton cantidad={1} alto={56} />;
  if (estado.error) return <EstadoError mensaje={estado.error} onReintentar={estado.reintentar} reintentando={estado.reintentando} />;

  const hay = estado.cantidad > 0;
  return (
    <TouchableOpacity
      style={[styles.aviso, hay && styles.avisoConNovedades]}
      onPress={onAbrir}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityHint="Abre tus solicitudes y amigos"
    >
      <View style={styles.campana}>
        <Icono nombre="campana" tamano={20} />
        {hay && <View style={styles.punto} />}
      </View>
      <Text style={[styles.texto, hay && styles.textoConNovedades]} numberOfLines={2}>{textoNotificaciones(estado.cantidad)}</Text>
      <Icono nombre="adelante" tamano={16} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  aviso: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 14,
    borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avisoConNovedades: { borderColor: COLORES.lila, backgroundColor: 'rgba(178, 140, 255, 0.18)' },
  campana: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  punto: { position: 'absolute', top: 4, right: 4, width: 10, height: 10, borderRadius: 5, backgroundColor: '#ff4d67', borderWidth: 1, borderColor: '#fff' },
  texto: { flex: 1, color: 'rgba(255,255,255,0.75)', fontSize: 14 },
  textoConNovedades: { color: '#fff', fontWeight: 'bold' },
});
