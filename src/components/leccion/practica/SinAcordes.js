// Archivo: src/components/leccion/practica/SinAcordes.js
// Una canción de la que no se conoce ningún acorde: no hay nada para dibujar ni para escuchar.
// Se avisa y se puede volver (o, en una lección, saltear sin XP).
import { StyleSheet, View } from 'react-native';
import { BotonAtras, BotonesPaso, BotonSaltear } from '../pasos/BotonesPaso';
import { Text } from '../../ui/Texto';

export function SinAcordes({ onBack, onFinish, finishing, permitirSaltear }) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.texto}>No tenemos los acordes de esta canción, así que todavía no se puede practicar.</Text>
      <BotonesPaso style={styles.botones}>
        <BotonAtras onPress={onBack} />
        {permitirSaltear ? <BotonSaltear onFinish={onFinish} finishing={finishing} /> : null}
      </BotonesPaso>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', gap: 12 },
  texto: { color: '#fff', fontSize: 15, textAlign: 'center', paddingHorizontal: 12 },
  // La fila va en el medio de la pantalla, no abajo, y no se estira de punta a punta
  botones: { maxWidth: 520, paddingTop: 0 },
});
