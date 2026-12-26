import React, { useContext, useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthContext } from '../context/AuthContext';
import { precargarImagenes } from '../utils/precarga';
import { LoadingModal } from '../components/ui/estados/LoadingModal'; // 👈 El nuevo modal
import { ProgresoScreen } from '../screens/perfil/ProgresoScreen';
import { RankingScreen } from '../screens/social/RankingScreen';
import { RankingGrupoScreen } from '../screens/social/RankingGrupoScreen';
import { LogrosScreen } from '../screens/perfil/LogrosScreen';
import { PreguntasFrecuentesScreen } from '../screens/ayuda/PreguntasFrecuentesScreen';
import { PerfilPublicoScreen } from '../screens/social/PerfilPublicoScreen';
import { SolicitudesScreen } from '../screens/social/SolicitudesScreen';
import { FeedbackScreen } from '../screens/ayuda/FeedbackScreen';
import { GruposScreen } from '../screens/social/GruposScreen';
import { GrupoChatScreen } from '../screens/social/GrupoChatScreen';
import { ReportarErrorScreen } from '../screens/ayuda/ReportarErrorScreen';
import { ContactoScreen } from '../screens/ayuda/ContactoScreen';
import { AgregarAmigoScreen } from '../screens/social/AgregarAmigoScreen';
import { InvitacionAmigoScreen } from '../screens/social/InvitacionAmigoScreen';
import { useInvitacionLink } from '../hooks/social/useInvitacionLink';

import { LoginScreen } from '../screens/cuenta/LoginScreen';
import { RegisterScreen } from '../screens/cuenta/RegisterScreen';
import { RecuperarPasswordScreen } from '../screens/cuenta/RecuperarPasswordScreen';
import { CreateUserScreen } from '../screens/perfil/CreateUserScreen';
import { SelectUserScreen } from '../screens/perfil/SelectUserScreen';
import { AjustesCuentaScreen } from '../screens/cuenta/AjustesCuentaScreen';
import { TerminosScreen } from '../screens/cuenta/TerminosScreen';
import { useTerminos } from '../hooks/cuenta/useTerminos';
import { ESTADOS_TERMINOS } from '../utils/cuenta/terminos';
import { EditUserScreen } from '../screens/perfil/EditUserScreen';
import { InicioScreen } from '../screens/aprender/InicioScreen';
import { CursosScreen } from '../screens/aprender/CursosScreen';
import { MiPerfilScreen } from '../screens/perfil/MiPerfilScreen';
import { LeccionScreen } from '../screens/aprender/LeccionScreen';
import { ClaseMuestraScreen } from '../screens/aprender/ClaseMuestraScreen';
import { AfinadorScreen } from '../screens/aprender/AfinadorScreen';
import { CancionesScreen } from '../screens/aprender/CancionesScreen';
import { CancionScreen } from '../screens/aprender/CancionScreen';
import { Background } from '../components/ui/Background';
import { UsoMicrofonoScreen } from '../screens/ayuda/UsoMicrofonoScreen';

const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef();

// Antes cada cambio de pantalla mostraba la pantalla de carga 0,8 s a propósito: en un celular
// lento se sumaba al tiempo real de montar la pantalla. Ahora la carga se muestra solo cuando hay
// algo que esperar (cada pantalla usa LoadingModal mientras busca sus datos).
export function AppNavigator() {
  const { isLoading, userToken } = useContext(AuthContext);
  const [navegacionLista, setNavegacionLista] = useState(false);
  const terminos = useTerminos();

  // Links melodika://invitar/<token>: se elige el perfil y después se muestra la invitación
  useInvitacionLink({
    navigationRef,
    navegacionLista,
    haySesion: userToken !== null,
  });

  // Ya se leyó la sesión guardada: se puede mostrar la app
  useEffect(() => {
    // Se espera también al fondo: así la primera pantalla ya aparece con su imagen
    if (!isLoading) precargarImagenes.then(() => SplashScreen.hideAsync()).catch(() => {});
  }, [isLoading]);

  if (isLoading || terminos.estado === ESTADOS_TERMINOS.CARGANDO) {
    return (
      <Background>
        {/* 👇 El modal avisa qué está haciendo la app al arrancar */}
        <LoadingModal visible={true} text="Afinando las cuerdas..." />
      </Background>
    );
  }

  // Antes de entrar (y de crear el primer perfil) hay que haber aceptado los términos. Va fuera de la
  // navegación: ninguna pantalla ni link puede saltearlo
  if (terminos.estado !== ESTADOS_TERMINOS.PASAR) return <TerminosScreen terminos={terminos} />;

  return (
    <NavigationContainer ref={navigationRef} onReady={() => setNavegacionLista(true)}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {userToken === null ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="RecuperarPassword" component={RecuperarPasswordScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="SelectUser" component={SelectUserScreen} />
            <Stack.Screen name="CreateUser" component={CreateUserScreen} />
            <Stack.Screen name="EditUser" component={EditUserScreen} />
            <Stack.Screen name="AjustesCuenta" component={AjustesCuentaScreen} />
            {/* "Home" es el Inicio (resumen); la lista de cursos es "Cursos" */}
            <Stack.Screen name="Home" component={InicioScreen} />
            <Stack.Screen name="Cursos" component={CursosScreen} />
            <Stack.Screen name="MiPerfil" component={MiPerfilScreen} />
            <Stack.Screen name="Leccion" component={LeccionScreen} />
            <Stack.Screen name="ClaseMuestra" component={ClaseMuestraScreen} />
            <Stack.Screen name="Progreso" component={ProgresoScreen} />
            <Stack.Screen name="Ranking" component={RankingScreen} />
            <Stack.Screen name="RankingGrupo" component={RankingGrupoScreen} />
            <Stack.Screen name="Logros" component={LogrosScreen} />
            <Stack.Screen name="PreguntasFrecuentes" component={PreguntasFrecuentesScreen} />
            <Stack.Screen name="PerfilPublico" component={PerfilPublicoScreen} />
            <Stack.Screen name="Solicitudes" component={SolicitudesScreen} />
            <Stack.Screen name="AgregarAmigo" component={AgregarAmigoScreen} />
            <Stack.Screen name="InvitacionAmigo" component={InvitacionAmigoScreen} />
            <Stack.Screen name="Feedback" component={FeedbackScreen} />
            <Stack.Screen name="Grupos" component={GruposScreen} />
            <Stack.Screen name="GrupoChat" component={GrupoChatScreen} />
            <Stack.Screen name="ReportarError" component={ReportarErrorScreen} />
            <Stack.Screen name="Contacto" component={ContactoScreen} />
            <Stack.Screen name="UsoMicrofono" component={UsoMicrofonoScreen} />
            <Stack.Screen name="Afinador" component={AfinadorScreen} />
            <Stack.Screen name="Canciones" component={CancionesScreen} />
            <Stack.Screen name="Cancion" component={CancionScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}