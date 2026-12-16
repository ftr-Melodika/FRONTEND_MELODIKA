// Archivo: src/screens/cuenta/RecuperarPasswordScreen.js
// "¿Olvidaste tu contraseña?": se pide el email y el backend manda un mail con el link.
// La contraseña nueva se elige en la página web de ese link, no en la app.
import { useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { Background } from '../../components/ui/Background';
import { InputField } from '../../components/form/campos/InputField';
import { Button } from '../../components/ui/Button';
import { FormScroll } from '../../components/form/FormScroll';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioAuth } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { esEmailValido } from '../../utils/cuenta/email';

const MENSAJE_ENVIADO = 'Si hay una cuenta con ese email, te mandamos un link para elegir una contraseña nueva.';

export function RecuperarPasswordScreen({ navigation, route }) {
  const authService = useServicioAuth();
  // Si ya lo escribió en el inicio de sesión, aparece cargado
  const [email, setEmail] = useState(route?.params?.email ?? '');
  const [loading, setLoading] = useState(false);
  const { mostrarAlerta } = useAvisos();

  const handleEnviar = async () => {
    if (!email.trim()) return mostrarAlerta('Faltan datos', 'Escribí tu email.');
    if (!esEmailValido(email)) return mostrarAlerta('Revisá los datos', 'El email no tiene un formato válido.');
    setLoading(true);
    try {
      const mensaje = await authService.recuperarPassword(email.trim());
      mostrarAlerta('Revisá tu correo', mensaje || MENSAJE_ENVIADO, [
        { text: 'OK', onPress: () => navigation.popTo('Login') },
      ]);
    } catch (error) {
      mostrarAlerta('No pudimos enviar el correo', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Background>
      <FormScroll style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
        <View style={styles.glassCard}>
          <Button
            title="Volver" icono="volver"
            variant="back"
            onPress={() => navigation.goBack()}
            style={styles.backButtonInside}
            textStyle={{ fontSize: 16 }}
          />
          <Text style={styles.title}>Recuperar contraseña</Text>
          <Text style={styles.explicacion}>Escribí el email de tu cuenta y te mandamos un link para elegir una contraseña nueva.</Text>

          <InputField placeholder="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" />

          <Button title="Enviar link" onPress={handleEnviar} loading={loading} style={styles.boton} />
        </View>
      </FormScroll>
    </Background>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, width: '100%' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingVertical: 8 },
  glassCard: { alignSelf: 'center', width: '70%', maxWidth: 560, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 25, paddingVertical: 12, paddingHorizontal: 25, borderColor: 'rgba(255, 255, 255, 0.2)', borderWidth: 1 },
  backButtonInside: { alignSelf: 'flex-start' },
  title: { fontSize: 24, color: '#fff', textAlign: 'center', marginBottom: 6, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  explicacion: { color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 10 },
  boton: { marginVertical: 4 },
});
