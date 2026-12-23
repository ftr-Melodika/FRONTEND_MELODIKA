// Archivo: src/components/ui/ScreenHeader.js
// Encabezado de las pantallas internas: botón de menú (☰) a la izquierda, título en el centro de la pantalla y
// "← Volver" a la derecha (si hay a dónde volver). El propio header maneja el menú lateral, así cada pantalla
// no tiene que hacerlo.
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BotonVolver } from '../menu/BotonVolver';
import { MenuButton } from '../menu/MenuButton';
import { SideMenu } from '../menu/SideMenu';
import { EncabezadoCentrado } from './EncabezadoCentrado';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { Text } from './Texto';

// `imagen` (opcional) va antes del título, en el centro, por ejemplo la foto de un grupo.
// `right` (opcional): botones que van a la derecha, antes de "Volver".
// `conVolver` (por defecto sí): la flecha aparece solo si hay una pantalla anterior (Inicio no la tiene).
// Las pantallas que ya traen su propio "Volver" pasan `conVolver={false}` para no duplicarlo.
export function ScreenHeader({ title, right, imagen, conVolver = true }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigation = useNavigation();

  return (
    <>
      <EncabezadoCentrado
        style={styles.header}
        izquierda={<MenuButton onPress={() => setIsMenuOpen(true)} />}
        centro={(
          <>
            {imagen}
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
          </>
        )}
        derecha={(
          <>
            {right}
            {conVolver && navigation.canGoBack() && <BotonVolver onPress={() => navigation.goBack()} />}
          </>
        )}
      />
      <SideMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 16 },
  title: { flexShrink: 1, fontSize: 24, color: '#fff', fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center' },
});
