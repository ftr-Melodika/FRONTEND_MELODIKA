// Archivo: src/components/ui/tarjetas/ModalTarjeta.js
// Una tarjeta sobre la pantalla oscurecida. Se monta solo mientras está abierta.
import { Modal, Pressable, View, StyleSheet } from 'react-native';
import { Button } from '../Button';
import { BarraTeclado } from '../../form/BarraTeclado';
import { PROPS_CORTINA, colorCortina } from '../../../theme/cortina';
import { FUENTE_TITULO } from '../../../theme/fuentes';
import { COLORES } from '../../../theme/colores';
import { Text } from '../Texto';

// `style` da el tamaño y la disposición de la tarjeta. `cerrarAlTocarAfuera`: tocar la zona oscura la cierra.
export function ModalTarjeta({ onCerrar, cerrarAlTocarAfuera = false, style, children }) {
  const tarjeta = [styles.tarjeta, style];
  return (
    <Modal visible {...PROPS_CORTINA} animationType="fade" onRequestClose={onCerrar}>
      {cerrarAlTocarAfuera ? (
        <Pressable style={styles.fondo} onPress={onCerrar} accessibilityLabel="Cerrar">
          {/* El Pressable de adentro evita que un toque en la tarjeta la cierre */}
          <Pressable style={tarjeta} onPress={() => {}} accessibilityViewIsModal>{children}</Pressable>
        </Pressable>
      ) : (
        <View style={styles.fondo}>
          <View style={tarjeta} accessibilityViewIsModal>{children}</View>
        </View>
      )}
      <BarraTeclado />
    </Modal>
  );
}

// La tarjeta grande, con título y botón "Cerrar" (frenado mientras `ocupado`)
export function ModalPanel({ titulo, onCerrar, ocupado, children }) {
  return (
    <ModalTarjeta onCerrar={onCerrar} style={styles.panel}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>{titulo}</Text>
        <Button title="Cerrar" variant="secondary" onPress={onCerrar} disabled={ocupado} style={styles.cerrar} />
      </View>
      {children}
    </ModalTarjeta>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colorCortina('rgba(8,8,12,0.7)'), alignItems: 'center', justifyContent: 'center', padding: 20 },
  tarjeta: { width: '100%', backgroundColor: '#111122', borderRadius: 20, borderWidth: 1, borderColor: COLORES.lila },
  panel: { maxWidth: 700, height: '100%', maxHeight: 420, padding: 16 },
  encabezado: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  titulo: { flex: 1, color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  cerrar: { width: 'auto', minHeight: 36, paddingVertical: 4, paddingHorizontal: 14, marginVertical: 0 },
});
