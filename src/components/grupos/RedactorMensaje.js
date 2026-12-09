// Archivo: src/components/grupos/RedactorMensaje.js
// La caja para escribir en el chat del grupo y el botón "Enviar". Usa CampoTexto: en iPhone la franja
// del teclado (BarraTeclado, ya incluida en Background) muestra lo escrito y el botón "Listo".
import { View, StyleSheet } from 'react-native';
import { CampoTexto } from '../form/CampoTexto';
import { Button } from '../ui/Button';

const MAXIMO_CARACTERES = 1000;

export function RedactorMensaje({ texto, onCambiarTexto, onEnviar, enviando }) {
  return (
    <View style={styles.redactor}>
      <CampoTexto
        style={styles.entrada}
        placeholder="Escribí un mensaje..."
        placeholderTextColor="rgba(255, 255, 255, 0.7)"
        value={texto}
        onChangeText={onCambiarTexto}
        maxLength={MAXIMO_CARACTERES}
        multiline
        accessibilityLabel="Mensaje para el grupo"
      />
      <Button title="Enviar" onPress={onEnviar} loading={enviando} disabled={!texto.trim()} style={styles.botonEnviar} />
    </View>
  );
}

const styles = StyleSheet.create({
  redactor: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 6 },
  entrada: { flex: 1, minHeight: 44, maxHeight: 100, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: '#fff', fontSize: 15 },
  botonEnviar: { width: 100, minHeight: 44, paddingVertical: 8, marginVertical: 0 },
});
