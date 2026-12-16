// Archivo: src/components/leccion/pasos/PasoLayout.js
// El esqueleto de un paso de una lección: ocupa todo el alto, con el contenido arriba y la fila
// de botones (ver BotonesPaso) abajo.
import { StyleSheet, View } from 'react-native';

export function PasoLayout({ children }) {
  return <View style={styles.paso}>{children}</View>;
}

// La zona del contenido cuando va centrado y se queda con todo el espacio libre
export function PasoContenido({ children, style }) {
  return <View style={[styles.contenido, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  paso: { flex: 1, width: '100%', justifyContent: 'space-between' },
  contenido: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' },
});
