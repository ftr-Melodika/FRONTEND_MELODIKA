// Archivo: src/components/ui/estados/EstadoLista.js
// Los tres estados de una lista que se llena con datos del backend: cargando (bloques que laten),
// error (con "Reintentar") y vacía. Con datos no muestra nada: la lista la dibuja quien lo usa.
import { View, StyleSheet } from 'react-native';
import { Button } from '../Button';
import { EstadoError } from './EstadoError';
import { ListaSkeleton } from './Skeleton';
import { Text } from '../Texto';

// El aviso de que no hay nada, con un botón opcional (`accion`: { titulo, onPress })
export function EstadoVacio({ texto, accion }) {
  if (!accion) return <Text style={styles.texto}>{texto}</Text>;
  return (
    <View style={styles.caja}>
      <Text style={styles.texto}>{texto}</Text>
      <Button title={accion.titulo} variant="secondary" onPress={accion.onPress} style={styles.boton} />
    </View>
  );
}

// `esqueleto`: { cantidad, alto }. `vacia`: la lista no tiene elementos. `vacio`: lo que recibe EstadoVacio
export function EstadoLista({ cargando, error, onReintentar, reintentando, esqueleto, vacia, vacio }) {
  if (cargando) return <ListaSkeleton {...esqueleto} />;
  if (error) return <EstadoError mensaje={error} onReintentar={onReintentar} reintentando={reintentando} />;
  return vacia ? <EstadoVacio {...vacio} /> : null;
}

const styles = StyleSheet.create({
  caja: { alignItems: 'center' },
  texto: { color: 'rgba(255,255,255,0.8)', fontSize: 15, textAlign: 'center', marginTop: 20 },
  boton: { width: 220, marginTop: 12 },
});
