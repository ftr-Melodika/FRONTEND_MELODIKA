import { useState, useContext } from 'react'; 
import { View, StyleSheet } from 'react-native';
import { Background } from '../../components/ui/Background';
import { InputField } from '../../components/form/campos/InputField';
import { Button } from '../../components/ui/Button';
import { AuthContext } from '../../context/AuthContext'; 
import { FormScroll } from '../../components/form/FormScroll';
import { TarjetaVidrio } from '../../components/ui/tarjetas/TarjetaVidrio';
import { AvisoConfirmarEmail } from '../../components/form/AvisoConfirmarEmail';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioAuth, useServicioGoogleAuth } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { esEmailValido } from '../../utils/cuenta/email';
import { Text } from '../../components/ui/Texto';

export function LoginScreen({ navigation }) {
  const authService = useServicioAuth();
  const googleAuthService = useServicioGoogleAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const { login } = useContext(AuthContext);
  const { mostrarAlerta } = useAvisos();
  // Email que el backend rechazó por no estar confirmado: mientras no se cambie, se ofrece reenviar el correo
  const [emailSinConfirmar, setEmailSinConfirmar] = useState(null);

  // Un solo inicio de sesión a la vez: con email o con Google
  const handleLogin = async () => {
    if (loading || loadingGoogle) return;
    if (!email || !password) return mostrarAlerta('Faltan datos', 'Completá tu email y tu contraseña.');
    if (!esEmailValido(email)) return mostrarAlerta('Revisá los datos', 'El email no tiene un formato válido.');
    setLoading(true);
    try {
      const data = await authService.login(email.trim(), password);
      await login(data.token, data.cuenta, data.refreshToken, data.expiresAt);
    } catch (error) {
      if (error.codigo === 'EMAIL_NO_CONFIRMADO') setEmailSinConfirmar(email.trim());
      else mostrarAlerta('No pudimos iniciar sesión', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading || loadingGoogle) return;
    setLoadingGoogle(true);
    try {
      const data = await googleAuthService.login();
      if (data) await login(data.token, data.cuenta, data.refreshToken, data.expiresAt);
    } catch (error) {
      mostrarAlerta('No pudimos iniciar sesión con Google', error.message);
    } finally {
      setLoadingGoogle(false);
    }
  };

  return (
    <Background>
      <FormScroll style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
      <TarjetaVidrio>
        <Text style={styles.title}>Inicio de sesión</Text>
        
        <InputField placeholder="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" />
        
        <InputField placeholder="Contraseña" secureTextEntry value={password} onChangeText={setPassword} />

        <Button
          title="¿Olvidaste tu contraseña?"
          variant="link"
          onPress={() => navigation.navigate('RecuperarPassword', { email: email.trim() })}
          style={styles.linkOlvido}
        />

        {emailSinConfirmar === email.trim() && <AvisoConfirmarEmail email={emailSinConfirmar} />}

        <Button title="Iniciar sesión" onPress={handleLogin} loading={loading} disabled={loadingGoogle} style={styles.boton} />

        <View style={styles.containerLinks}>
          <Text style={styles.textoLink}>¿No creaste tu cuenta todavía?</Text>
          <Button title="Creá tu cuenta" variant="link" onPress={() => navigation.navigate('Register')} />
        </View>

        <Button title="Iniciá sesión con Google" variant="secondary" onPress={handleGoogleLogin} loading={loadingGoogle} disabled={loading} style={styles.boton} />
      </TarjetaVidrio>
      </FormScroll>
    </Background>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, width: '100%' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingVertical: 8, paddingBottom: 8 },
  title: { fontSize: 24, color: '#fff', textAlign: 'center', marginBottom: 10, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
  containerLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6, marginVertical: 6 },
  textoLink: { color: 'rgba(255,255,255,0.7)' },
  boton: { marginVertical: 4 },
  linkOlvido: { alignSelf: 'center' }
});