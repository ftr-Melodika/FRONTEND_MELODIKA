// Archivo: src/screens/perfil/CreateUserScreen.js
import { useState, useContext } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Background } from '../../components/ui/Background';
import { InputField } from '../../components/form/campos/InputField';
import { Button } from '../../components/ui/Button';
import { AuthContext } from '../../context/AuthContext';
import { DatePickerField } from '../../components/form/campos/DatePickerField';
import { DropdownField } from '../../components/form/campos/DropdownField';
import { PaisField } from '../../components/form/campos/PaisField';
import { ModoZurdoField } from '../../components/form/campos/ModoZurdoField';
import { OPCIONES_GENERO } from '../../data/generos';
import { FormScroll } from '../../components/form/FormScroll';
import { AvatarPicker } from '../../components/form/campos/AvatarPicker';

// 👇 Importamos nuestro servicio especialista
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioPerfiles } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';


export function CreateUserScreen({ navigation }) {
  const perfilesService = useServicioPerfiles();
  const { mostrarAlerta } = useAvisos();
  const { actualizarPerfil } = useContext(AuthContext);

  const [nombre, setNombre] = useState('');
  const [username, setUsername] = useState('');
  const [pais, setPais] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [gender, setGender] = useState('');
  const [esZurdo, setEsZurdo] = useState(false);
  const [birthdayISO, setBirthdayISO] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(null);

  // También queda escrito en la pantalla, al lado del botón, para tenerlo a la vista mientras se corrige
  const mostrarError = (titulo, mensaje) => {
    setErrorGuardado(mensaje);
    mostrarAlerta(titulo, mensaje);
  };

  // Calcular ancho responsivo para la tarjeta para que nunca supere el ancho de pantalla
  const SCREEN_WIDTH = Dimensions.get('window').width;
  const cardWidth = Math.round(SCREEN_WIDTH * 0.94);

  const handleCreateUser = async () => {
    if (!nombre || !username || !birthdayISO) return mostrarError('Faltan datos', 'Completá el nombre, el nombre de usuario y la fecha de nacimiento.');
    setLoading(true);
    setErrorGuardado(null);

    try {
      // 👇 Usamos el servicio, la pantalla ya no sabe qué es un Endpoint
      const nuevoPerfil = await perfilesService.crearPerfil({
        nombre: nombre.trim(), 
        username: username.trim(), 
        fecha_nacimiento: birthdayISO, 
        pais: pais.trim() || null, 
        avatarUrl: fotoUrl.trim() || null, 
        genero: gender || null,
        esZurdo,
      });
      
      // Guardamos en contexto global y navegamos. En Cursos lo recibe "Tocá cualquier cuerda para
      // comenzar" (ver PrimeraCuerdaModal), que hace de bienvenida: no hace falta otra alerta.
      await actualizarPerfil(nuevoPerfil);
      // Home queda como única pantalla: si SelectUser siguiera debajo, mostraría la lista vieja, sin este perfil
      navigation.reset({ index: 0, routes: [{ name: 'Home', params: { bienvenida: true } }] });

    } catch (error) {
      // El servicio ya filtró el error a un mensaje legible
      mostrarError('No pudimos crear el perfil', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Background>
      <FormScroll
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        <View style={[styles.glassCard, { width: cardWidth }]}>
          <Button 
            title="Volver" icono="volver" 
            variant="back" 
            onPress={() => navigation.goBack()} 
            style={styles.backButtonInside}
            textStyle={styles.backButtonText}
          />
          <Text style={styles.title}>Crear perfil</Text>
          <AvatarPicker value={fotoUrl} onChange={setFotoUrl} nombre={nombre} />
          <InputField placeholder="Nombre completo" value={nombre} onChangeText={setNombre} />
          <InputField placeholder="Nombre de usuario" value={username} onChangeText={setUsername} />
          <DatePickerField onDateChange={setBirthdayISO} />
          <PaisField value={pais} onSelect={setPais} />
          <DropdownField label="Género" options={OPCIONES_GENERO} value={gender} onSelect={setGender} />
          <ModoZurdoField value={esZurdo} onChange={setEsZurdo} />
          <Button title="Crear perfil" onPress={handleCreateUser} loading={loading} />
          {!!errorGuardado && <Text style={styles.errorGuardado}>{errorGuardado}</Text>}
        </View>
      </FormScroll>
    </Background>
  );
}

const styles = StyleSheet.create({
  errorGuardado: { color: '#ffb3bd', fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 4 },
  backButtonInside: { alignSelf: 'flex-start', marginBottom: 15 },
  backButtonText: { fontSize: 16, fontWeight: '600' },
  scrollContent: { flexGrow: 1, justifyContent: 'flex-start', alignItems: 'center', paddingVertical: 20 },
  glassCard: { alignSelf: 'center', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 25, paddingVertical: 18, paddingHorizontal: 28, marginVertical: 18, borderColor: 'rgba(255, 255, 255, 0.2)', borderWidth: 1 },
  title: { fontSize: 24, color: '#fff', textAlign: 'center', marginBottom: 15, fontFamily: FUENTE_TITULO, fontWeight: 'bold' },
});