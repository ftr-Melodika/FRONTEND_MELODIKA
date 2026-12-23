import { Icono } from '../../icono/Icono';
import { View, StyleSheet, Pressable } from 'react-native';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

export function Checkbox({ label, checked, onChange, style }) {
  return (
    <Pressable style={[styles.checkboxContainer, style]} onPress={() => onChange(!checked)}>
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <Icono nombre="check" tamano={14} />}
      </View>
      {label && <Text style={styles.checkboxLabel}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, paddingHorizontal: 2 },
  checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.6)', justifyContent: 'center', alignItems: 'center', marginRight: 10, backgroundColor: 'rgba(255, 255, 255, 0.05)' },
  checkboxChecked: { backgroundColor: COLORES.lila, borderColor: COLORES.lila },
  checkboxLabel: { color: 'rgba(255, 255, 255, 0.85)', fontSize: 13, flex: 1 },
});