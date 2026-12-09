// Archivo: src/screens/perfil/SelectUserScreen.js

import { Icono } from '../../components/icono/Icono';
import { useState, useEffect, useContext } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Background } from '../../components/ui/Background';
import { AuthContext } from '../../context/AuthContext';
import { ProfileAvatar } from '../../components/perfil/ProfileAvatar';
import { Button } from '../../components/ui/Button';
import { EstadoError } from '../../components/avisos/EstadoError';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { LoadingModal } from '../../components/ui/LoadingModal';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioPerfiles } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { TEXTO_DATOS_DESACTUALIZADOS } from '../../hooks/useConsultas';

// Mismo límite que valida el backend (perfilService.MAX_PERFILES)
const MAX_PERFILES = 4;

export function SelectUserScreen({ navigation, route }) {
  const perfilesService = useServicioPerfiles();
  const { mostrarAlerta } = useAvisos();
  const margenes = useMargenesSeguros();
  const { logout, actualizarPerfil } = useContext(AuthContext);
  // Si ya se vieron los perfiles (caché), aparecen al instante y se actualizan en segundo plano
  const queryClient = useQueryClient();
  const enCache = queryClient.getQueryData(['perfiles']);
  const [perfiles, setPerfiles] = useState(Array.isArray(enCache) ? enCache : []);
  const [loading, setLoading] = useState(!enCache);
  // El texto del error si no se pudieron traer los perfiles (sin él, la lista vacía parecería "no tenés perfiles")
  const [errorCarga, setErrorCarga] = useState(null);
  
  // 👇 1. NUEVO ESTADO: Controla si estamos administrando perfiles
  const [isEditMode, setIsEditMode] = useState(false); 

  // Como los perfiles pueden cambiar en la pantalla de edición,
  // movemos el fetch a una función que se ejecute cada vez que la pantalla gana foco (focus)
  // 1. Efecto inicial para buscar datos solo al montar
  useEffect(() => {
    fetchPerfiles();
  }, []);

  // Sin perfiles no hay nada que administrar: si se borra el último, se sale del modo edición para
  // que vuelva a aparecer el botón de agregar
  useEffect(() => {
    if (perfiles.length === 0) setIsEditMode(false);
  }, [perfiles.length]);

  // 2. Efecto para reaccionar a los cambios que vienen de EditUserScreen
  useEffect(() => {
    if (route?.params?.perfilActualizado) {
      const actualizar = (lista) => lista.map((p) => p.id === route.params.perfilActualizado.id ? route.params.perfilActualizado : p);
      setPerfiles(actualizar);
      queryClient.setQueryData(['perfiles'], (lista) => (Array.isArray(lista) ? actualizar(lista) : lista));
      // Limpiamos el parámetro para que no se vuelva a ejecutar
      navigation.setParams({ perfilActualizado: undefined });
    }

    if (route?.params?.perfilEliminadoId) {
      const quitar = (lista) => lista.filter((p) => p.id !== route.params.perfilEliminadoId);
      setPerfiles(quitar);
      queryClient.setQueryData(['perfiles'], (lista) => (Array.isArray(lista) ? quitar(lista) : lista));
      navigation.setParams({ perfilEliminadoId: undefined });
    }
  }, [route?.params?.perfilActualizado, route?.params?.perfilEliminadoId]);

  async function fetchPerfiles() {
    if (!enCache) setLoading(true);
    try {
      const perfilesData = await perfilesService.obtenerPerfiles();
      const lista = Array.isArray(perfilesData) ? perfilesData : [];
      queryClient.setQueryData(['perfiles'], lista);
      setPerfiles(lista);
      setErrorCarga(null);
    } catch (error) {
      // Si la sesión murió de verdad, axiosClient ya cerró la sesión y la app volvió al login.
      // Cualquier otro error (sin internet, servidor caído) no cierra la sesión: se muestra con "Reintentar".
      if (error.isAuthError) {
        mostrarAlerta('No pudimos cargar tus perfiles', 'Probá de nuevo en un rato.');
        return;
      }
      setErrorCarga(error.message);
    } finally {
      setLoading(false);
    }
  }

  // 👇 2. NUEVA LÓGICA AL PRESIONAR EL AVATAR
  const handleActionPerfil = async (perfil) => {
    if (isEditMode) {
      // Si estamos en modo edición, NO iniciamos sesión. 
      // Enviamos el objeto 'perfil' (QUE CONTIENE EL ID) a la pantalla de edición.
      navigation.navigate('EditUser', { perfilAEditar: perfil });
    } else {
      // Flujo normal: Iniciar sesión
      try {
        setLoading(true);
        await actualizarPerfil(perfil); 
        navigation.replace('Home'); 
      } catch (error) {
        mostrarAlerta('No pudimos entrar al perfil', 'Probá de nuevo en un rato.');
        setLoading(false);
      }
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

        {/* Sin perfiles guardados y con error: se explica y se ofrece reintentar (no se ofrece crear uno) */}
        {!loading && errorCarga && perfiles.length === 0 && (
          <EstadoError mensaje={errorCarga} onReintentar={fetchPerfiles} reintentando={loading} style={styles.error} />
        )}
        {!loading && errorCarga && perfiles.length > 0 && (
          <Text style={styles.textoDesactualizado}>{TEXTO_DATOS_DESACTUALIZADOS}</Text>
        )}

        {!loading && !(errorCarga && perfiles.length === 0) && (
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
            {!isEditMode && !errorCarga && perfiles.length < MAX_PERFILES && (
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
            <Button
              title="Cerrar sesión"
              variant="danger"
              onPress={() => logout()}
              style={styles.actionButton}
            />
          </View>
        )}
      </ScrollView>
      <LoadingModal visible={loading} text="Buscando perfiles..." />
    </Background>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, width: '100%' },
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 20, paddingHorizontal: 20 },
  title: { fontSize: 30, color: '#fff', fontFamily: FUENTE_TITULO, fontWeight: 'bold', marginBottom: 6, textAlign: 'center' },
  subtitle: { color: '#fff', fontSize: 14 },
  error: { marginTop: 22 },
  textoDesactualizado: { color: '#ffd35c', fontSize: 12, textAlign: 'center', marginTop: 8 },
  profilesRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', gap: 30, marginTop: 22 },
  avatarWrapper: { position: 'relative' },
  editBadge: { position: 'absolute', right: 0, top: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 4 },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 15, marginTop: 24 },
  actionButton: { width: 240 },
});
