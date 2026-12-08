// Archivo: src/components/leccion/pasos/BotonesPaso.js
// La fila de botones de abajo de los pasos de una lección, y los botones que van en ella.
// En la fila, cada botón ocupa una parte igual.
import { StyleSheet, View } from 'react-native';
import { Button } from '../../ui/Button';
import { COLORES } from '../../../theme/colores';

export const TEXTO_TERMINAR = 'Terminar Lección';

export function BotonesPaso({ children, style }) {
  return <View style={[styles.fila, style]}>{children}</View>;
}

// El botón que avanza o termina. Con `destacado` en false queda con el color común de los botones.
export function BotonPrincipal({ destacado = true, ...props }) {
  return <Button style={[styles.mitad, destacado && styles.destacado]} {...props} />;
}

export function BotonSecundario({ style = styles.mitad, ...props }) {
  return <Button variant="secondary" style={style} {...props} />;
}

// Sin `onPress` no hay a dónde volver y no se muestra
export function BotonAtras({ onPress, title = 'Atrás' }) {
  if (!onPress) return null;
  return <BotonSecundario title={title} icono="volver" onPress={onPress} />;
}

// Saltear la clase sin XP. Con `enFila` en false va solo (por ejemplo, adentro de un cartel)
export function BotonSaltear({ onFinish, finishing, enFila = true }) {
  return (
    <BotonSecundario
      title="Saltear (sin XP)"
      onPress={() => onFinish({ omitida: true })}
      loading={finishing}
      style={enFila ? styles.mitad : null}
    />
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', gap: 15, paddingTop: 4 },
  mitad: { flex: 1 },
  destacado: { backgroundColor: COLORES.violeta },
});
