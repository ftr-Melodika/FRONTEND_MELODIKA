// Archivo: src/screens/social/InvitacionAmigoScreen.js
// Destino del link melodika://invitar/<token>: muestra quién invita y permite enviar la solicitud.
import { useContext, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { LoadingModal } from '../../components/ui/estados/LoadingModal';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { AuthContext } from '../../context/AuthContext';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioAmistades } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { useAccion } from '../../hooks/ui/useAccion';
import { useInvitacionRecibida, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';

const ERROR_RECARGA = 'No pudimos actualizar la invitación.';

export function InvitacionAmigoScreen({ route, navigation }) {
  const amistadesService = useServicioAmistades();
  const margenes = useMargenesSeguros();
  const { perfil: miPerfil } = useContext(AuthContext);
  const miId = miPerfil?.id;
  const token = route.params?.token;
  const { mostrarToast } = useAvisos();

  const { ocupado: procesando, error: errorAccion, ejecutar } = useAccion();

  const consulta = useInvitacionRecibida(miId, token);
  useActualizarAlEnfocar(consulta);
  const datos = consulta.data ?? null; // { perfil, relacion }
  const error = mensajeError(consulta);

  // La acción salió bien pero no se pudo volver a pedir: se avisa aparte y no se muestran los botones viejos
  const [fallaRecarga, setFallaRecarga] = useState(false);
  const recargar = async () => {
    const { isError } = await consulta.refetch({ cancelRefetch: false });
    setFallaRecarga(isError);
  };

  // Primero la acción y después, aparte, la recarga: si solo falla la recarga, la acción igual se hizo
  const hacer = async (accion, textoExito) => {
    if (!(await ejecutar(accion))) return;
    mostrarToast(textoExito);
    await recargar();
  };

  const enviar = () => hacer(() => amistadesService.enviarSolicitudPorToken(miId, token), 'Solicitud enviada');
  const aceptar = () => hacer(() => amistadesService.responderSolicitud(miId, datos.relacion.amistadId, 'aceptar'), 'Solicitud aceptada');

  const salir = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'));

  const renderAcciones = () => {
    const estado = datos.relacion?.estado;
    if (datos.esPropio || estado === 'propia' || datos.perfil.id === miId) {
      return <Text style={styles.estado}>Este es tu propio link. Compartilo con quien quieras sumar.</Text>;
    }
    switch (estado) {
      case 'amigos':
        return <Text style={styles.estado}>¡Ya son amigos!</Text>;
      case 'enviada':
        return <Text style={styles.estado}>Ya le enviaste una solicitud. Falta que la acepte.</Text>;
      case 'recibida':
        return (
          <>
            <Text style={styles.estado}>Esta persona ya te había enviado una solicitud.</Text>
            <Button title="Aceptar solicitud" onPress={aceptar} loading={procesando} />
          </>
        );
      default:
        return <Button title="Enviar solicitud de amistad" onPress={enviar} loading={procesando} />;
    }
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader
          title="Invitación de amistad"
          conVolver={false}
          right={<Button title="Cerrar" icono="volver" variant="back" onPress={salir} />}
        />

        {!!error && <EstadoError mensaje={error} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />}

        {!!datos && (
          <View style={styles.tarjeta}>
            <AvatarUsuario nombre={datos.perfil.nombre} foto={datos.perfil.avatarUrl} tamano={84} />
            <Text style={styles.nombre}>{datos.perfil.nombre}</Text>
            <Text style={styles.username}>@{datos.perfil.username}</Text>
            <Text style={styles.invita}>te invita a ser su amigo en Melodika</Text>
            <View style={styles.acciones}>
              {/* Con datos viejos no se muestran los botones: se podría mandar dos veces lo mismo */}
              {fallaRecarga ? <EstadoError mensaje={ERROR_RECARGA} onReintentar={recargar} reintentando={consulta.isFetching} /> : renderAcciones()}
            </View>
            {!!errorAccion && <Text style={styles.error}>{errorAccion}</Text>}
            <Button
              title="Ver perfil"
              variant="link"
              onPress={() => navigation.navigate('PerfilPublico', { perfilId: datos.perfil.id })}
              style={styles.verPerfil}
            />
          </View>
        )}
      </View>
      <LoadingModal visible={consulta.isLoading} text="Abriendo invitación..." />
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginTop: 10 },
  tarjeta: { alignSelf: 'center', alignItems: 'center', width: '60%', maxWidth: 420, padding: 16, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  nombre: { color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
  username: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginTop: 2 },
  invita: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 6, marginBottom: 6, textAlign: 'center' },
  acciones: { width: '100%' },
  estado: { color: COLORES.verde, fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginVertical: 6 },
  verPerfil: { marginTop: 8 },
});
