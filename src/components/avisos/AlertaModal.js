// Archivo: src/components/avisos/AlertaModal.js
// La ventana de aviso con el diseño de Melodika. Reemplaza a Alert.alert, que en web no se ve.
// Los botones usan la misma forma que Alert.alert: { text, style: 'cancel' | 'destructive', onPress }.
import { Modal, View, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { PROPS_CORTINA, colorCortina } from '../../theme/cortina';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const BOTON_ENTENDIDO = [{ text: 'Entendido' }];

const varianteDe = (boton) => {
  if (boton.style === 'destructive') return 'danger';
  if (boton.style === 'cancel') return 'secondary';
  return 'primary';
};

export function AlertaModal({ alerta, onCerrar }) {
  if (!alerta) return null;
  const botones = alerta.botones?.length ? alerta.botones : BOTON_ENTENDIDO;
  const cancelar = botones.find((b) => b.style === 'cancel');

  const tocar = (boton) => {
    onCerrar();
    boton.onPress?.();
  };

  return (
    <Modal
      visible
      {...PROPS_CORTINA}
      animationType="fade"
      supportedOrientations={['landscape', 'landscape-left', 'landscape-right', 'portrait']}
      onRequestClose={() => tocar(cancelar || botones[botones.length - 1])}
    >
      <View style={styles.fondo}>
        <View style={styles.tarjeta} accessibilityViewIsModal accessibilityRole="alert">
          {!!alerta.titulo && <Text style={styles.titulo}>{alerta.titulo}</Text>}
          {!!alerta.mensaje && <Text style={styles.mensaje}>{alerta.mensaje}</Text>}
          <View style={styles.botones}>
            {botones.map((boton) => (
              <Button key={boton.text} title={boton.text} variant={varianteDe(boton)} onPress={() => tocar(boton)} style={styles.boton} />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colorCortina('rgba(8,6,28,0.7)'), padding: 24 },
  tarjeta: { width: '100%', maxWidth: 440, paddingVertical: 22, paddingHorizontal: 26, borderRadius: 22, gap: 10, backgroundColor: COLORES.tarjeta, borderWidth: 1.5, borderColor: 'rgba(178,140,255,0.6)' },
  titulo: { color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center' },
  mensaje: { color: 'rgba(255,255,255,0.88)', fontSize: 15, lineHeight: 21, textAlign: 'center' },
  botones: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 6 },
  boton: { width: 'auto', minWidth: 140, marginVertical: 0 },
});
