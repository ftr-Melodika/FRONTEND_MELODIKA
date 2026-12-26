// Archivo: src/components/form/CasillaTerminos.js
// La casilla para aceptar los términos, con los enlaces a los términos y a la política de privacidad.
// La usan el registro y la pantalla que los pide al entrar (TerminosScreen).
import { StyleSheet, Linking } from 'react-native';
import { Checkbox } from './campos/Checkbox';
import { Text } from '../ui/Texto';
import { COLORES } from '../../theme/colores';
import { URL_PRIVACIDAD, URL_TERMINOS } from '../../config/api';

function Enlace({ url, children }) {
  return (
    <Text style={styles.enlace} accessibilityRole="link" onPress={() => Linking.openURL(url).catch(() => {})}>
      {children}
    </Text>
  );
}

export function CasillaTerminos({ marcada, onCambiar }) {
  return (
    <Checkbox
      label={
        <>
          Acepto los <Enlace url={URL_TERMINOS}>términos y condiciones</Enlace> y leí la{' '}
          <Enlace url={URL_PRIVACIDAD}>política de privacidad</Enlace>
        </>
      }
      checked={marcada}
      onChange={onCambiar}
    />
  );
}

const styles = StyleSheet.create({
  enlace: { color: COLORES.lila, textDecorationLine: 'underline' },
});
