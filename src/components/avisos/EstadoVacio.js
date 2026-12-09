// Archivo: src/components/avisos/EstadoVacio.js
// El formato único para "no hay nada todavía": un texto que explica por qué está vacío y, si sirve,
// un botón con lo que puede hacer el alumno (por ejemplo "Crear grupo").
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';

export function EstadoVacio({ mensaje, textoAccion, onAccion, style }) {
  if (!mensaje) return null;
  return (
    <View style={[styles.caja, style]}>
      <Text style={styles.texto}>{mensaje}</Text>
      {!!textoAccion && !!onAccion && <Button title={textoAccion} onPress={onAccion} style={styles.boton} />}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 12, gap: 6 },
  texto: { color: 'rgba(255,255,255,0.8)', fontSize: 15, textAlign: 'center', maxWidth: 420 },
  boton: { width: 'auto', minWidth: 160, alignSelf: 'center' },
});
