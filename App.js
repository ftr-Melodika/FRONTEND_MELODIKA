import React from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { FUENTES_A_CARGAR } from './src/theme/fuentes';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryClient, opcionesPersistencia } from './src/api/queryClient';
// Importamos el Provider que acabamos de crear
import { AuthProvider } from './src/context/AuthContext';
// Alertas propias, cartelitos y el cartel de "Sin conexión": van afuera de AuthProvider porque él también avisa
import { AvisosProvider } from './src/context/AvisosContext';
// El RachaProvider va acá para que la animación de racha pueda aparecer desde cualquier pantalla.
import { RachaProvider } from './src/context/RachaContext';
// El permiso del micrófono va arriba de todo: su ventana puede aparecer sobre cualquier pantalla
import { PermisoMicrofonoProvider } from './src/context/PermisoMicrofonoContext';
// El tutorial de bienvenida: lo usan Inicio, el menú y la lección. Necesita el perfil (AuthProvider) y los avisos
import { TutorialProvider } from './src/context/TutorialContext';
import { FinDelTutorial } from './src/components/tutorial/BienvenidaTutorial';
// Si algo se rompe al dibujar, muestra "Algo se rompió" con Reintentar
import { PantallaRecuperacion } from './src/components/ui/estados/PantallaRecuperacion';
// Importamos tu sistema de navegación (las pantallas)
import { AppNavigator } from './src/navigation/AppNavigator';

// La pantalla de inicio se queda hasta que la sesión esté leída (ver AppNavigator)
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  // Las letras de la app (Montserrat y Lato) vienen adentro de la app: mientras se carga sigue la pantalla de inicio.
  // Si fallara, la app arranca igual con la letra del sistema.
  const [fuentesListas, errorFuentes] = useFonts(FUENTES_A_CARGAR);
  if (!fuentesListas && !errorFuentes) return null;

  return (
    // La red de seguridad va por fuera de todo: también cubre los errores de los contextos.
    // Adentro, la caché de datos va primero: la usan todas las pantallas y se guarda entre aperturas de la app
    <PantallaRecuperacion>
      <PersistQueryClientProvider client={queryClient} persistOptions={opcionesPersistencia}>
        {/* Envolvemos al Navigator. Ahora TODAS las pantallas pueden saber si hay sesión */}
        <AvisosProvider>
          <AuthProvider>
            {/* La app es apaisada: escondemos la barra de arriba del celular (hora, batería) para ganar espacio */}
            <StatusBar hidden />
            <RachaProvider>
              <PermisoMicrofonoProvider>
                <TutorialProvider>
                  <AppNavigator />
                  <FinDelTutorial />
                </TutorialProvider>
              </PermisoMicrofonoProvider>
            </RachaProvider>
          </AuthProvider>
        </AvisosProvider>
      </PersistQueryClientProvider>
    </PantallaRecuperacion>
  );
}
