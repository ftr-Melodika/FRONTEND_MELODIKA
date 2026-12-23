// Archivo: src/components/perfil/EncabezadoPerfil.js
// "Volver" y título de las pantallas de crear y editar perfil.
import { StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { Text } from '../ui/Texto';

export function EncabezadoPerfil({ titulo, onVolver }) {
  return (
    <>
      <Button
        title="Volver" icono="volver"
        variant="back"
        onPress={onVolver}
        style={styles.volver}
        textStyle={styles.volverTexto}
      />
      <Text style={styles.titulo}>{titulo}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  volver: { alignSelf: 'flex-start', marginBottom: 15 },
  volverTexto: { fontSize: 16, fontWeight: '600' },
  titulo: { fontSize: 24, color: '#fff', textAlign: 'center', marginBottom: 15, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
});
