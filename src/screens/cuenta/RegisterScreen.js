import { useState } from 'react';
import { View, Text, StyleSheet, Alert, Linking } from 'react-native';
import { COLORES } from '../../theme/colores';
import { URL_TERMINOS } from '../../config/api';
import { Background } from '../../components/ui/Background';
import { InputField } from '../../components/form/campos/InputField';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/form/campos/Checkbox'; // 👈 Checkbox importado
import { DatePickerField } from '../../components/form/campos/DatePickerField';
import { cumpleEdadMinima, MENSAJE_MENOR_DE_EDAD } from '../../utils/formularioPerfil';
import { REQUISITOS_PASSWORD, passwordValida } from '../../utils/password';
import { FormScroll } from '../../components/form/FormScroll';
import { TarjetaVidrio } from '../../components/ui/TarjetaVidrio';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioAuth } from '../../hooks/useServicios';

export function RegisterScreen({ navigation }) {
  const authService = useServicioAuth();
  const [nombre, setNombre] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState(''); // AAAA-MM-DD
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!nombre || !fechaNacimiento || !email || !password || !confirmPassword) return Alert.alert('Error', 'Faltan campos.');
    if (!cumpleEdadMinima(fechaNacimiento)) return Alert.alert('Error', MENSAJE_MENOR_DE_EDAD);
    // La contraseña se usa tal cual se escribió (el inicio de sesión tampoco la recorta)
    if (password !== confirmPassword) return Alert.alert('Error', 'Las contraseñas no coinciden.');
    if (!passwordValida(password)) return Alert.alert('Contraseña no válida', REQUISITOS_PASSWORD);
    if (!acceptTerms) return Alert.alert('Error', 'Tenés que aceptar los términos y condiciones.');

    setLoading(true);
    try {
      await authService.registrar(nombre.trim(), email.trim(), password, fechaNacimiento);
    } catch (error) {
      setLoading(false);
      return Alert.alert('Error en Registro', error.message);
    }
    // Cuenta creada: no se entra directo, primero hay que confirmar el correo
    setLoading(false);
    Alert.alert('Revisá tu correo', 'Tu cuenta se creó. Te mandamos un mail: tocá el botón para confirmarla y después iniciá sesión. Si no lo ves, revisá el spam.');
    navigation.popTo('Login');
  };

  return (
    <Background>
      <TarjetaVidrio style={styles.tarjeta}>
        <FormScroll showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Button 
            title="Volver" icono="volver" 
            variant="back" 
            onPress={() => navigation.goBack()} 
            style={styles.backButtonInside}
            textStyle={{ fontSize: 16 }}
          />
          <Text style={styles.title}>Crear cuenta</Text>
          <InputField placeholder="Nombre" value={nombre} onChangeText={setNombre} />
          <DatePickerField onDateChange={setFechaNacimiento} />
          <InputField placeholder="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <InputField placeholder="Contraseña" secureTextEntry={true} value={password} onChangeText={setPassword} />
          <Text style={styles.requisitos}>{REQUISITOS_PASSWORD}</Text>
          <InputField placeholder="Confirmar contraseña" secureTextEntry={true} value={confirmPassword} onChangeText={setConfirmPassword} />

          {/* 👇 Checkbox limpio */}
          <Checkbox
            label={
              <>
                Acepto los{' '}
                <Text
                  style={styles.linkTerminos}
                  accessibilityRole="link"
                  onPress={() => Linking.openURL(URL_TERMINOS).catch(() => {})}
                >
                  términos y condiciones
                </Text>
              </>
            }
            checked={acceptTerms}
            onChange={setAcceptTerms}
          />

          {/* 👇 Botón de carga */}
          <Button title="Crear cuenta" onPress={handleRegister} loading={loading} style={{ marginTop: 10 }} />

          <View style={{alignItems: 'center', marginTop: 10}}>
            <Text style={{color: 'rgba(255,255,255,0.7)'}}>¿Ya tenés una cuenta?</Text>
            <Button title="Iniciá sesión" variant="link" onPress={() => navigation.popTo('Login')} />
          </View>
        </FormScroll>
      </TarjetaVidrio>
    </Background>
  );
}

const styles = StyleSheet.create({
  backButtonInside: { alignSelf: 'flex-start' },
  tarjeta: { maxHeight: '90%', paddingVertical: 2 },
  scrollContent: { paddingVertical: 16 },
  linkTerminos: { color: COLORES.lila, textDecorationLine: 'underline' },
  requisitos: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: -4, marginBottom: 10 },
  title: { fontSize: 26, color: '#fff', textAlign: 'center', marginBottom: 15, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
});