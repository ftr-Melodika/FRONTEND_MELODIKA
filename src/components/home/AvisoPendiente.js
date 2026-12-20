// Archivo: src/components/home/AvisoPendiente.js
// Cartelito arriba a la derecha de Inicio que recuerda una clase pendiente (ver useAvisoPendiente):
// "¿Probamos «…» de nuevo?" / "¿Seguimos con «…»?", con "Vamos" y "Más tarde".
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { COLORES } from '../../theme/colores';

// enCurso: 'vamos' | 'masTarde' | null, el botón que está esperando al servidor
export function AvisoPendiente({ pregunta, cursoTitulo, onVamos, onMasTarde, enCurso, error, top, right }) {
  const ocupado = !!enCurso;
  return (
    <View style={[styles.tarjeta, { top, right }]} accessibilityLiveRegion="polite">
      <Text style={styles.pregunta}>{pregunta}</Text>
      {!!cursoTitulo && <Text style={styles.curso} numberOfLines={1}>Te quedó pendiente en {cursoTitulo}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.botones}>
        <Button title="Más tarde" variant="secondary" tamano="chico" onPress={onMasTarde} loading={enCurso === 'masTarde'} disabled={ocupado} style={styles.boton} />
        <Button title="Vamos" tamano="chico" onPress={onVamos} loading={enCurso === 'vamos'} disabled={ocupado} style={styles.boton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    position: 'absolute', zIndex: 20, width: 300, padding: 12, borderRadius: 14,
    backgroundColor: '#2b2660', borderWidth: 1, borderColor: COLORES.lila,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 12,
  },
  pregunta: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  curso: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  error: { color: COLORES.rosa, fontSize: 12, marginTop: 6 },
  botones: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 10 },
  boton: { width: 'auto', marginVertical: 0, paddingHorizontal: 14 },
});
