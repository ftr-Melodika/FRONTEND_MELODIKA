// Archivo: src/components/tutorial/ConsejoPausa.js
// El consejo que aparece una sola vez al entrar por primera vez a una clase con mástil (ver useConsejoPausa).
import { StyleSheet, View } from 'react-native';
import { ModalTarjeta } from '../ui/tarjetas/ModalTarjeta';
import { Button } from '../ui/Button';
import { Icono, COLORES_ICONO } from '../icono/Icono';
import { COLORES } from '../../theme/colores';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { Text } from '../ui/Texto';

export function ConsejoPausa({ onCerrar }) {
  return (
    <ModalTarjeta onCerrar={onCerrar} style={styles.tarjeta}>
      <Icono nombre="guitarra" tamano={40} acento={COLORES_ICONO.violeta} />
      <Text style={styles.titulo}>Para pausar, tocá la pantalla</Text>
      <Text style={styles.texto}>
        En las clases con mástil no hay botones: tocá cualquier parte de la pantalla para pausar.
        Desde ahí podés reiniciar, volver o saltear la clase.
      </Text>
      <View style={styles.botones}>
        <Button title="Entendido" onPress={onCerrar} style={styles.boton} />
      </View>
    </ModalTarjeta>
  );
}

const styles = StyleSheet.create({
  tarjeta: { maxWidth: 460, padding: 20, alignItems: 'center', gap: 8, backgroundColor: COLORES.tarjeta },
  titulo: { color: '#fff', fontSize: 21, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  texto: { color: 'rgba(255,255,255,0.85)', fontSize: 15, textAlign: 'center' },
  botones: { flexDirection: 'row', alignSelf: 'stretch', marginTop: 4 },
  boton: { flex: 1, marginVertical: 0 },
});
