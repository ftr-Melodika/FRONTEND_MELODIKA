// Archivo: src/components/ui/ScreenHeader.js
// Encabezado de las pantallas internas: botón de menú (☰) + título + "← Volver" a la derecha (si hay a dónde volver).
// El propio header maneja el menú lateral, así cada pantalla no tiene que hacerlo.
import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BotonVolver } from '../menu/BotonVolver';
import { MenuButton } from '../menu/MenuButton';
import { SideMenu } from '../menu/SideMenu';
import { FUENTE_TITULO } from '../../theme/fuentes';

// `imagen` (opcional) va antes del título, por ejemplo la foto de un grupo.
// `conVolver` (por defecto sí): la flecha aparece solo si hay una pantalla anterior (Inicio no la tiene).
// Las pantallas que ya traen su propio "Volver" pasan `conVolver={false}` para no duplicarlo.
export function ScreenHeader({ title, right, imagen, conVolver = true }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <MenuButton onPress={() => setIsMenuOpen(true)} />
      {imagen}
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {right}
      {conVolver && navigation.canGoBack() && <BotonVolver onPress={() => navigation.goBack()} />}
      <SideMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 15 },
  title: { flex: 1, fontSize: 24, color: '#fff', fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
});
