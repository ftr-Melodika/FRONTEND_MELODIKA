// Archivo: src/components/ui/tarjetas/PantallaTarjeta.js
// Pantalla de formulario largo: fondo, desplazamiento que esquiva el teclado y una tarjeta ancha.
import { StyleSheet } from 'react-native';
import { Background } from '../Background';
import { FormScroll } from '../../form/FormScroll';
import { TarjetaVidrio } from './TarjetaVidrio';

export function PantallaTarjeta({ children }) {
  return (
    <Background>
      <FormScroll
        style={styles.scroll}
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <TarjetaVidrio ancha>{children}</TarjetaVidrio>
      </FormScroll>
    </Background>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  contenido: { flexGrow: 1, justifyContent: 'flex-start', alignItems: 'center', paddingVertical: 20 },
});
