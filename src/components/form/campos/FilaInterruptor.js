// Archivo: src/components/form/campos/FilaInterruptor.js
// Un texto con su interruptor. Con `detalle` es una tarjeta (formularios de perfil); `enLista` es
// la fila con línea abajo (ajustes del grupo).
import { StyleSheet, Switch, View } from 'react-native';
import { TextoConIcono } from '../../icono/Icono';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

// icono: opcional, delante del título. etiqueta: lo que lee el lector de pantalla (por defecto, el título)
export function FilaInterruptor({ titulo, icono, detalle, enLista = false, etiqueta = titulo, value, onValueChange, disabled }) {
  const estiloTitulo = enLista ? styles.tituloEnLista : styles.titulo;
  const encabezado = icono
    ? <TextoConIcono nombre={icono} tamano={18} style={estiloTitulo}>{titulo}</TextoConIcono>
    : <Text style={estiloTitulo}>{titulo}</Text>;

  return (
    <View style={enLista ? styles.fila : styles.tarjeta}>
      {enLista ? encabezado : (
        <View style={styles.textos}>
          {encabezado}
          <Text style={styles.detalle}>{detalle}</Text>
        </View>
      )}
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: 'rgba(255,255,255,0.3)', true: COLORES.lila }}
        thumbColor="#fff"
        accessibilityLabel={etiqueta}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 10 },
  textos: { flex: 1 },
  titulo: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  detalle: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  tituloEnLista: { flex: 1, color: '#fff', fontSize: 14 },
});
