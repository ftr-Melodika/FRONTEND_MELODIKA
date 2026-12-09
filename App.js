import React from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryClient, opcionesPersistencia } from './src/api/queryClient';
// Importamos el Provider que acabamos de crear
import { AuthProvider } from './src/context/AuthContext';
// Alertas propias, cartelitos y el cartel de "Sin conexión": van afuera de AuthProvider porque él también avisa
import { AvisosProvider } from './src/context/AvisosContext';
// El StreakProvider va acá para que la animación de racha pueda aparecer desde cualquier pantalla.
import { StreakProvider } from './src/context/StreakContext';
// El permiso del micrófono va arriba de todo: su ventana puede aparecer sobre cualquier pantalla
import { PermisoMicrofonoProvider } from './src/context/PermisoMicrofonoContext';
// Importamos tu sistema de navegación (las pantallas)
import { AppNavigator } from './src/navigation/AppNavigator';

// La pantalla de inicio se queda hasta que la sesión esté leída (ver AppNavigator)
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  return (
    // La caché de datos va afuera: la usan todas las pantallas y se guarda entre aperturas de la app
    <PersistQueryClientProvider client={queryClient} persistOptions={opcionesPersistencia}>
      {/* Envolvemos al Navigator. Ahora TODAS las pantallas pueden saber si hay sesión */}
      <AvisosProvider>
        <AuthProvider>
          {/* La app es apaisada: escondemos la barra de arriba del celular (hora, batería) para ganar espacio */}
          <StatusBar hidden />
          <StreakProvider>
            <PermisoMicrofonoProvider>
              <AppNavigator />
            </PermisoMicrofonoProvider>
          </StreakProvider>
        </AuthProvider>
      </AvisosProvider>
    </PersistQueryClientProvider>
  );
}
