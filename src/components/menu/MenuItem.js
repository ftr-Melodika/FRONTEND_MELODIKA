import { Icono } from '../icono/Icono';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

// secundario: las opciones de adentro de un acordeón (más chicas y sin la marca a la izquierda)
export function MenuItem({ title, icon, isActive, onPress, secundario = false }) {
  return (
    <TouchableOpacity
      style={[
        secundario ? styles.subContainer : styles.container,
        isActive && (secundario ? styles.subActiveContainer : styles.activeContainer),
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ selected: !!isActive }}
    >
      <Icono nombre={icon} tamano={secundario ? 18 : 22} style={secundario ? styles.subIcon : styles.icon} />
      <Text style={[secundario ? styles.subText : styles.text, isActive && styles.activeText]} numberOfLines={2}>{title}</Text>
    </TouchableOpacity>
  );
}


const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 25, borderLeftWidth: 4, borderLeftColor: 'transparent' },
  activeContainer: { backgroundColor: 'rgba(178, 140, 255, 0.1)', borderLeftColor: COLORES.lila },
  icon: { marginRight: 15 },
  text: { color: 'rgba(255,255,255,0.85)', fontSize: 16, fontWeight: '600', flexShrink: 1, flexWrap: 'wrap' },
  activeText: { color: COLORES.lila, fontWeight: 'bold' },

  subContainer: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 12, borderRadius: 8, marginRight: 10 },
  subActiveContainer: { backgroundColor: 'rgba(178, 140, 255, 0.12)' },
  subIcon: { marginRight: 8 },
  subText: { color: 'rgba(255,255,255,0.65)', fontSize: 14, fontWeight: '500', flexShrink: 1 },
});
