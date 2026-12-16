import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Background } from '../../components/ui/Background';
import { InputField } from '../../components/form/campos/InputField';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/form/campos/Checkbox'; // 👈 Checkbox importado
import { REQUISITOS_PASSWORD, passwordValida } from '../../utils/cuenta/password';
import { FormScroll } from '../../components/form/FormScroll';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioAuth } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { esEmailValido } from '../../utils/cuenta/email';


export function RegisterScreen({ navigation }) {
  const authService = useServicioAuth();
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const { mostrarAlerta } = useAvisos();

  const handleRegister = async () => {
    if (!nombre || !apellido || !telefono || !email || !password || !confirmPassword) return mostrarAlerta('Faltan datos', 'Completá todos los campos.');
    if (!/^\+?\d{10,15}$/.test(telefono.trim())) return mostrarAlerta('Revisá los datos', 'El teléfono debe tener entre 10 y 15 números (sin espacios ni guiones).');
    if (!esEmailValido(email)) return mostrarAlerta('Revisá los datos', 'El email no tiene un formato válido.');
    // La contraseña se usa tal cual se escribió (el inicio de sesión tampoco la recorta)
    if (password !== confirmPassword) return mostrarAlerta('Revisá los datos', 'Las contraseñas no coinciden.');
    if (!passwordValida(password)) return mostrarAlerta('Contraseña no válida', REQUISITOS_PASSWORD);
    if (!acceptTerms) return mostrarAlerta('Revisá los datos', 'Tenés que aceptar los términos y condiciones.');

    setLoading(true);
    try {
      await authService.registrar(nombre.trim(), apellido.trim(), telefono.trim(), email.trim(), password);
    } catch (error) {
      setLoading(false);
      return mostrarAlerta('No pudimos crear tu cuenta', error.message);
    }
    // Cuenta creada: no se entra directo, primero hay que confirmar el correo
    setLoading(false);
    mostrarAlerta('Revisá tu correo', 'Tu cuenta se creó. Te mandamos un mail: tocá el botón para confirmarla y después iniciá sesión. Si no lo ves, revisá el spam.', [
      { text: 'OK', onPress: () => navigation.popTo('Login') },
    ]);
  };

  return (
    <Background>
      <View style={styles.glassCard}>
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
          <InputField placeholder="Apellido" value={apellido} onChangeText={setApellido} />
          <InputField placeholder="Teléfono (ej: 1123456789)" value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" />
          <InputField placeholder="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <InputField placeholder="Contraseña" secureTextEntry={true} value={password} onChangeText={setPassword} />
          <Text style={styles.requisitos}>{REQUISITOS_PASSWORD}</Text>
          <InputField placeholder="Confirmar contraseña" secureTextEntry={true} value={confirmPassword} onChangeText={setConfirmPassword} />

          {/* 👇 Checkbox limpio */}
          <Checkbox label="Acepto los términos y condiciones" checked={acceptTerms} onChange={setAcceptTerms} />

          {/* 👇 Botón de carga */}
          <Button title="Crear cuenta" onPress={handleRegister} loading={loading} style={{ marginTop: 10 }} />

          <View style={{alignItems: 'center', marginTop: 10}}>
            <Text style={{color: 'rgba(255,255,255,0.7)'}}>¿Ya tenés una cuenta?</Text>
            <Button title="Iniciá sesión" variant="link" onPress={() => navigation.popTo('Login')} />
          </View>
        </FormScroll>
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  backButtonInside: { alignSelf: 'flex-start' },
  glassCard: { alignSelf: 'center', width: '70%', maxWidth: 560, maxHeight: '90%', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 25, borderColor: 'rgba(255, 255, 255, 0.2)', borderWidth: 1, paddingHorizontal: 25, paddingVertical: 2 },
  scrollContent: { paddingVertical: 16 },
  requisitos: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: -4, marginBottom: 10 },
  title: { fontSize: 26, color: '#fff', textAlign: 'center', marginBottom: 15, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
});