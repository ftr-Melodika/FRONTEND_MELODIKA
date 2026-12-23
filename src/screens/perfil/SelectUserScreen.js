// Archivo: src/screens/perfil/SelectUserScreen.js

import { Icono } from '../../components/icono/Icono';
import { useState, useEffect, useContext } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Background } from '../../components/ui/Background';
import { AuthContext } from '../../context/AuthContext';
import { ProfileAvatar } from '../../components/perfil/ProfileAvatar';
import { Button } from '../../components/ui/Button';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { TIPOS_ERROR, clasificarError } from '../../utils/errorUtils';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { LoadingModal } from '../../components/ui/estados/LoadingModal';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useAvisos } from '../../hooks/useAvisos';
import { datosDesactualizados, TEXTO_DATOS_DESACTUALIZADOS } from '../../hooks/useConsultas';
import { usePerfiles, CLAVE_PERFILES } from '../../hooks/cuenta/usePerfiles';
import { tomarInvitacionPendiente } from '../../hooks/social/useInvitacionLink';
import { estadoTrasElegirPerfil } from '../../utils/social/invitaciones';
import { Text } from '../../components/ui/Texto';

// Mismo límite que valida el backend (perfilService.MAX_PERFILES)
const MAX_PERFILES = 4;
const MENSAJE_SIN_ACCESO = 'No pudimos cargar tus perfiles. Probá de nuevo en un rato.';

export function SelectUserScreen({ navigation, route }) {
  const margenes = useMargenesSeguros();
  const { logout, actualizarPerfil } = useContext(AuthContext);
  const { mostrarAlerta } = useAvisos();
  const queryClient = useQueryClient();
  const consulta = usePerfiles();
  const perfiles = Array.isArray(consulta.data) ? consulta.data : [];
  // Sin nada que mostrar y con error: no es lo mismo que no tener perfiles
  const fallo = consulta.isError && consulta.data === undefined;
  // Si falló el servidor (no la conexión ni la sesión), cerrar sesión no ayuda: solo se puede reintentar
  const falloDelServidor = fallo && clasificarError(consulta.error) === TIPOS_ERROR.SERVIDOR;
  const [entrando, setEntrando] = useState(false);
  const loading = consulta.isPending || entrando;

  // 👇 1. NUEVO ESTADO: Controla si estamos administrando perfiles
  const [isEditMode, setIsEditMode] = useState(false); 

  // Sin perfiles no hay nada que administrar: se sale del modo para poder crear uno
  useEffect(() => {
    if (!loading && perfiles.length === 0) setIsEditMode(false);
  }, [loading, perfiles.length]);

  // Efecto para reaccionar a los cambios que vienen de EditUserScreen: se ven sin esperar al servidor
  useEffect(() => {
    if (route?.params?.perfilActualizado) {
      const actualizar = (lista) => lista.map((p) => p.id === route.params.perfilActualizado.id ? route.params.perfilActualizado : p);
      queryClient.setQueryData(CLAVE_PERFILES, (lista) => (Array.isArray(lista) ? actualizar(lista) : lista));
      // Limpiamos el parámetro para que no se vuelva a ejecutar
      navigation.setParams({ perfilActualizado: undefined });
    }

    if (route?.params?.perfilEliminadoId) {
      const quitar = (lista) => lista.filter((p) => p.id !== route.params.perfilEliminadoId);
      queryClient.setQueryData(CLAVE_PERFILES, (lista) => (Array.isArray(lista) ? quitar(lista) : lista));
      navigation.setParams({ perfilEliminadoId: undefined });
    }
  }, [route?.params?.perfilActualizado, route?.params?.perfilEliminadoId]);

  // 👇 2. NUEVA LÓGICA AL PRESIONAR EL AVATAR
  const handleActionPerfil = async (perfil) => {
    if (isEditMode) {
      // Si estamos en modo edición, NO iniciamos sesión. 
      // Enviamos el objeto 'perfil' (QUE CONTIENE EL ID) a la pantalla de edición.
      navigation.navigate('EditUser', { perfilAEditar: perfil });
    } else {
      // Flujo normal: Iniciar sesión
      setEntrando(true);
      if (!(await actualizarPerfil(perfil))) {
        setEntrando(false);
        mostrarAlerta('No pudimos entrar al perfil', 'Probá de nuevo en un rato.');
        return;
      }
      // Si había llegado un link de invitación, se muestra ahora que se sabe quién es
      navigation.reset(estadoTrasElegirPerfil(tomarInvitacionPendiente()));
    }
  };

  return (
    <Background>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, margenes]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          {/* Cambiamos el título si estamos editando */}
          {isEditMode ? 'Administrar perfiles' : '¿Quién va a tocar hoy?'}
        </Text>
        {isEditMode && <Text style={styles.subtitle}>Tocá un perfil para editarlo o eliminarlo</Text>}

        {!loading && fallo && (
          <EstadoError
            mensaje={consulta.error.isAuthError ? MENSAJE_SIN_ACCESO : consulta.error.message}
            onReintentar={() => consulta.refetch()}
            reintentando={consulta.isFetching}
          />
        )}

        {!loading && datosDesactualizados(consulta) && <Text style={styles.textoDesactualizado}>{TEXTO_DATOS_DESACTUALIZADOS}</Text>}

        {!loading && !fallo && (
          <View style={styles.profilesRow}>
            {perfiles.map((perfil) => (
              <View key={perfil.id} style={styles.avatarWrapper}>
                <ProfileAvatar
                  nombre={perfil.nombre}
                  foto={perfil.avatarUrl}
                  // Pasamos el perfil completo a la nueva función
                  onPress={() => handleActionPerfil(perfil)}
                />
                {/* Pequeño indicador visual de que es editable */}
                {isEditMode && (
                  <View style={styles.editBadge} pointerEvents="none">
                    <Icono nombre="lapiz" tamano={18} color="#3E3876" />
                  </View>
                )}
              </View>
            ))}

            {/* Si estamos editando, ocultamos el botón de agregar */}
            {!isEditMode && perfiles.length < MAX_PERFILES && (
              <ProfileAvatar
                isAddButton={true}
                onPress={() => navigation.navigate('CreateUser')}
              />
            )}
          </View>
        )}

        {/* Acciones: mismos botones que el resto de la app, uno al lado del otro */}
        {!loading && (
          <View style={styles.actionsRow}>
            {perfiles.length > 0 && (
              <Button
                title={isEditMode ? 'Listo' : 'Administrar perfiles'}
                icono={isEditMode ? 'check' : 'lapiz'}
                variant={isEditMode ? 'primary' : 'secondary'}
                onPress={() => setIsEditMode(!isEditMode)}
                style={styles.actionButton}
              />
            )}
            {!falloDelServidor && (
              <Button
                title="Cerrar sesión"
                variant="danger"
                onPress={() => logout()}
                style={styles.actionButton}
              />
            )}
          </View>
        )}
      </ScrollView>
      <LoadingModal visible={loading} text="Buscando perfiles..." />
    </Background>
  );
}

const styles = StyleSheet.create({
  textoDesactualizado: { color: '#ffd35c', fontSize: 12, textAlign: 'center', marginBottom: 4 },
  scroll: { flex: 1, width: '100%' },
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 20, paddingHorizontal: 20 },
  title: { fontSize: 30, color: '#fff', fontFamily: FUENTE_TITULO, fontWeight: 'bold', marginBottom: 6, textAlign: 'center' },
  subtitle: { color: '#fff', fontSize: 14 },
  profilesRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', gap: 30, marginTop: 22 },
  avatarWrapper: { position: 'relative' },
  editBadge: { position: 'absolute', right: 0, top: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 4 },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 15, marginTop: 24 },
  actionButton: { width: 240 },
});
