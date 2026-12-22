// Archivo: src/screens/perfil/CreateUserScreen.js
import { useState, useContext } from 'react';
import { StyleSheet } from 'react-native';
import { Button } from '../../components/ui/Button';
import { AuthContext } from '../../context/AuthContext';
import { PantallaTarjeta } from '../../components/ui/tarjetas/PantallaTarjeta';
import { EncabezadoPerfil } from '../../components/perfil/EncabezadoPerfil';
import { FormularioPerfil } from '../../components/perfil/FormularioPerfil';
import { useFormularioPerfil } from '../../hooks/cuenta/useFormularioPerfil';
import { datosDePerfil, cumpleEdadMinima, MENSAJE_MENOR_DE_EDAD } from '../../utils/formularioPerfil';

// 👇 Importamos nuestro servicio especialista
import { useServicioPerfiles } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { tomarInvitacionPendiente } from '../../hooks/social/useInvitacionLink';
import { estadoTrasElegirPerfil } from '../../utils/social/invitaciones';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';


export function CreateUserScreen({ navigation }) {
  const perfilesService = useServicioPerfiles();
  const { actualizarPerfil } = useContext(AuthContext);
  const { mostrarAlerta } = useAvisos();
  const { ofrecerTutorial } = useTutorial();

  const { valores, cambiar } = useFormularioPerfil();
  const [loading, setLoading] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(null);

  // También queda escrito en la pantalla, al lado del botón, para tenerlo a la vista mientras se corrige
  const mostrarError = (titulo, mensaje) => {
    setErrorGuardado(mensaje);
    mostrarAlerta(titulo, mensaje);
  };

  const handleCreateUser = async () => {
    if (!valores.nombre || !valores.username || !valores.fechaNacimiento) return mostrarError('Faltan datos', 'Completá el nombre, el nombre de usuario y la fecha de nacimiento.');
    if (!cumpleEdadMinima(valores.fechaNacimiento)) return mostrarError('Revisá los datos', MENSAJE_MENOR_DE_EDAD);
    setLoading(true);
    setErrorGuardado(null);

    try {
      // 👇 Usamos el servicio, la pantalla ya no sabe qué es un Endpoint
      const nuevoPerfil = await perfilesService.crearPerfil({
        ...datosDePerfil(valores),
        username: valores.username.trim(),
      });

      // En Inicio lo recibe el tutorial: "¡Bienvenido a Melodika!" (ver TutorialContext), que hace de
      // bienvenida: no hace falta otra alerta. Se marca antes de entrar con el perfil.
      await ofrecerTutorial(nuevoPerfil.id);
      if (!(await actualizarPerfil(nuevoPerfil))) {
        navigation.goBack(); // Quedó creado: se elige desde la lista
        return;
      }
      // El historial arranca de nuevo en Inicio (sin la elección de perfiles debajo). Si había
      // llegado un link de invitación, se muestra ahora que se sabe quién es.
      navigation.reset(estadoTrasElegirPerfil(tomarInvitacionPendiente()));

    } catch (error) {
      // El servicio ya filtró el error a un mensaje legible
      mostrarError('No pudimos crear el perfil', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PantallaTarjeta>
      <EncabezadoPerfil titulo="Crear perfil" onVolver={() => navigation.goBack()} />
      <FormularioPerfil valores={valores} onCambiar={cambiar} />
      <Button title="Crear perfil" onPress={handleCreateUser} loading={loading} />
      {!!errorGuardado && <Text style={styles.errorGuardado}>{errorGuardado}</Text>}
    </PantallaTarjeta>
  );
}

const styles = StyleSheet.create({
  errorGuardado: { color: COLORES.rosa, fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 4 },
});
