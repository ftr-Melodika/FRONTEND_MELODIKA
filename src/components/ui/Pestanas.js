// Archivo: src/components/ui/Pestanas.js
// Elegir una opción entre pocas: pestañas que reparten el ancho, o chips que se acomodan en varias filas.
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORES } from '../../theme/colores';
import { Text } from './Texto';

// - opciones: [{ id, titulo }]. `activa` es el id elegido.
// - tamano: 'grande' (pantallas), 'medio' (ventanas) o 'chico' (paneles angostos).
// - rol: 'tab' si cambia lo que se ve; 'radio' si es una respuesta de un formulario.
export function Pestanas({ opciones, activa, onElegir, tamano = 'grande', rol = 'tab', disabled, style }) {
  const medidas = TAMANOS[tamano];
  return (
    <View style={[styles.fila, medidas.fila, style]} accessibilityRole={rol === 'radio' ? 'radiogroup' : undefined}>
      {opciones.map(({ id, titulo }) => (
        <TouchableOpacity
          key={String(id)}
          style={[styles.pestana, medidas.pestana, activa === id && styles.activa]}
          onPress={() => onElegir(id)}
          disabled={disabled}
          activeOpacity={0.8}
          accessibilityRole={rol}
          accessibilityState={{ selected: activa === id }}
        >
          <Text style={[styles.texto, medidas.texto]}>{titulo}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// `opciones` son los textos mismos
export function Chips({ opciones, activa, onElegir }) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup">
      {opciones.map((opcion) => (
        <TouchableOpacity
          key={opcion}
          style={[styles.chip, opcion === activa && styles.activa]}
          onPress={() => onElegir(opcion)}
          activeOpacity={0.8}
          accessibilityRole="radio"
          accessibilityState={{ selected: opcion === activa, checked: opcion === activa }}
        >
          <Text style={styles.chipTexto}>{opcion}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row' },
  pestana: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  texto: { color: '#fff', fontWeight: 'bold' },
  activa: { backgroundColor: 'rgba(178,140,255,0.3)', borderColor: COLORES.lila },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  chipTexto: { color: '#fff', fontSize: 13, fontWeight: '600' },
});

const TAMANOS = {
  grande: StyleSheet.create({ fila: { gap: 8, marginBottom: 12 }, pestana: { paddingVertical: 10, borderRadius: 12 }, texto: { fontSize: 14 } }),
  medio: StyleSheet.create({ fila: { gap: 6, marginBottom: 8 }, pestana: { paddingVertical: 8, borderRadius: 10 }, texto: { fontSize: 13 } }),
  chico: StyleSheet.create({ fila: { gap: 6, marginBottom: 8 }, pestana: { paddingVertical: 6, borderRadius: 10 }, texto: { fontSize: 12 } }),
};
