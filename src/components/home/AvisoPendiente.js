// Archivo: src/components/home/AvisoPendiente.js
// Franja amarilla dentro de "Seguir aprendiendo" (Inicio) que recuerda una clase pendiente (ver useAvisoPendiente):
// "¿Probamos «…» de nuevo?" / "¿Seguimos con «…»?", con "Vamos" y "Más tarde". Solo aparece si hay una.
import { View, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { Icono, COLORES_ICONO } from '../icono/Icono';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

// enCurso: 'vamos' | 'masTarde' | null, el botón que está esperando al servidor
export function AvisoPendiente({ pregunta, cursoTitulo, onVamos, onMasTarde, enCurso, error }) {
  const ocupado = !!enCurso;
  return (
    <View style={styles.franja} accessibilityLiveRegion="polite">
      <View style={styles.textos}>
        <View style={styles.fila}>
          <Icono nombre="reloj" tamano={16} acento={COLORES_ICONO.oro} />
          <Text style={styles.pregunta}>{pregunta}</Text>
        </View>
        {!!cursoTitulo && <Text style={styles.curso} numberOfLines={1}>Te quedó pendiente en {cursoTitulo}</Text>}
        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
      <View style={styles.botones}>
        <Button title="Más tarde" variant="link" tamano="chico" onPress={onMasTarde} loading={enCurso === 'masTarde'} disabled={ocupado} style={styles.boton} />
        <Button title="Vamos" tamano="chico" onPress={onVamos} loading={enCurso === 'vamos'} disabled={ocupado} style={styles.boton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  franja: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 12, backgroundColor: 'rgba(255, 211, 92, 0.14)', borderWidth: 1, borderColor: COLORES.amarillo,
  },
  textos: { flex: 1, minWidth: 0 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pregunta: { flexShrink: 1, color: '#fff', fontSize: 16, fontWeight: 'bold' },
  curso: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 2 },
  error: { color: COLORES.rosa, fontSize: 12, marginTop: 4 },
  botones: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  boton: { width: 'auto', marginVertical: 0, paddingHorizontal: 12 },
});
