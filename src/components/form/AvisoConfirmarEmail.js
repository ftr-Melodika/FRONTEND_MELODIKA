// Archivo: src/components/form/AvisoConfirmarEmail.js
// Aviso dentro del inicio de sesión cuando la cuenta todavía no confirmó el correo.
import { View, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { useReenvioConfirmacion } from '../../hooks/cuenta/useReenvioConfirmacion';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

export function AvisoConfirmarEmail({ email }) {
  const { reenviar, enviando, segundos, resultado } = useReenvioConfirmacion(email);

  return (
    <View style={styles.aviso}>
      <Text style={styles.titulo}>Te falta confirmar tu correo.</Text>
      <Text style={styles.texto}>{resultado ?? 'Tocá el botón del mail que te mandamos y después iniciá sesión.'}</Text>
      <Button
        title={segundos > 0 ? `Reenviar correo (${segundos} s)` : 'Reenviar correo'}
        variant="secondary"
        onPress={reenviar}
        loading={enviando}
        disabled={segundos > 0}
        style={styles.boton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: { borderColor: COLORES.amarillo, borderWidth: 1, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12, marginVertical: 6 },
  titulo: { color: COLORES.amarillo, fontWeight: 'bold', textAlign: 'center' },
  texto: { color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 2 },
  boton: { marginVertical: 4 },
});
