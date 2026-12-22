// Archivo: src/components/canciones/DiagramaAcorde.js
// Cómo se arma un acorde de la canción, en una ventana encima de la pantalla.
import { Modal, Pressable, StyleSheet } from 'react-native';
import { GuitarNeck } from '../leccion/mastil/GuitarNeck';
import { Button } from '../ui/Button';
import { formaDeAcorde } from '../../utils/canciones';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { PROPS_CORTINA, colorCortina } from '../../theme/cortina';
import { Text } from '../ui/Texto';

export function DiagramaAcorde({ cancion, nombre, onCerrar }) {
  return (
    <Modal
      visible={!!nombre}
      {...PROPS_CORTINA}
      animationType="fade"
      onRequestClose={onCerrar}
      supportedOrientations={['landscape', 'landscape-left', 'landscape-right', 'portrait']}
    >
      <Pressable style={styles.fondo} onPress={onCerrar} accessibilityLabel="Cerrar">
        {!!nombre && (
          <Pressable style={styles.tarjeta} onPress={() => {}}>
            <Text style={styles.titulo}>{nombre}</Text>
            <GuitarNeck posiciones={formaDeAcorde(cancion, nombre)} />
            <Text style={styles.ayuda}>
              Los números son los dedos. Las cuerdas con ✕ no se tocan.{cancion.capo ? ` Con capo, el traste 0 es el capo (traste ${cancion.capo}).` : ''}
            </Text>
            <Button title="Cerrar" variant="secondary" onPress={onCerrar} />
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colorCortina('rgba(0,0,0,0.6)'), justifyContent: 'center', alignItems: 'center', padding: 20 },
  tarjeta: { width: '100%', maxWidth: 640, padding: 16, borderRadius: 18, backgroundColor: COLORES.tarjeta, gap: 10 },
  titulo: { color: '#fff', fontSize: 20, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  ayuda: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textAlign: 'center' },
});
