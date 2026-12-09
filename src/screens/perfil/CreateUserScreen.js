// Archivo: src/screens/perfil/CreateUserScreen.js
import { useState, useContext } from 'react';
import { Text, StyleSheet, Alert } from 'react-native';
import { Button } from '../../components/ui/Button';
import { AuthContext } from '../../context/AuthContext';
import { PantallaTarjeta } from '../../components/ui/PantallaTarjeta';
import { EncabezadoPerfil } from '../../components/perfil/EncabezadoPerfil';
import { FormularioPerfil } from '../../components/perfil/FormularioPerfil';
import { useFormularioPerfil } from '../../hooks/useFormularioPerfil';
import { datosDePerfil, cumpleEdadMinima, MENSAJE_MENOR_DE_EDAD } from '../../utils/formularioPerfil';

// 👇 Importamos nuestro servicio especialista
import { useServicioPerfiles } from '../../hooks/useServicios';
import { tomarInvitacionPendiente } from '../../hooks/social/useInvitacionLink';
import { estadoTrasElegirPerfil } from '../../utils/social/invitaciones';
import { COLORES } from '../../theme/colores';


export function CreateUserScreen({ navigation }) {
  const perfilesService = useServicioPerfiles();
  const { actualizarPerfil } = useContext(AuthContext);

  const { valores, cambiar } = useFormularioPerfil();
  const [loading, setLoading] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(null);

  // También queda escrito en la pantalla: el Alert no se ve en todas las plataformas
  const mostrarError = (mensaje) => {
    setErrorGuardado(mensaje);
    Alert.alert('Error', mensaje);
  };

  const handleCreateUser = async () => {
    if (!valores.nombre || !valores.username || !valores.fechaNacimiento) return mostrarError('Por favor completá los campos clave.');
    if (!cumpleEdadMinima(valores.fechaNacimiento)) return mostrarError(MENSAJE_MENOR_DE_EDAD);
    setLoading(true);
    setErrorGuardado(null);

    try {
      // 👇 Usamos el servicio, la pantalla ya no sabe qué es un Endpoint
      const nuevoPerfil = await perfilesService.crearPerfil({
        ...datosDePerfil(valores),
        username: valores.username.trim(),
      });

      // Guardamos en contexto global y navegamos. En Cursos lo recibe "Tocá cualquier cuerda para
      // comenzar" (ver PrimeraCuerdaModal), que hace de bienvenida: no hace falta otra alerta.
      if (!(await actualizarPerfil(nuevoPerfil))) {
        navigation.goBack(); // Quedó creado: se elige desde la lista
        return;
      }
      // El historial arranca de nuevo en Inicio (sin la elección de perfiles debajo). Si había
      // llegado un link de invitación, se muestra ahora que se sabe quién es.
      navigation.reset(estadoTrasElegirPerfil(tomarInvitacionPendiente(), { bienvenida: true }));

    } catch (error) {
      // El servicio ya filtró el error a un mensaje legible
      mostrarError(error.message);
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
