// Archivo: src/api/queryClient.js
// Caché de datos del servidor (React Query). Muestra al instante lo último que se vio y lo actualiza
// en segundo plano. Parte de la caché se guarda en el celular para que al reabrir la app ya haya algo.
import { AppState, Platform } from 'react-native';
import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { debeReintentar, registrarDetectorInternet } from '../utils/errorUtils';

// React Query se entera de si hay internet por NetInfo (en el celular no tiene cómo saberlo solo).
// Al volver la conexión, recarga sola las consultas de las pantallas abiertas (refetchOnReconnect).
// "Sin dato todavía" (null) cuenta como conectado, para no mostrar el cartel por error al abrir la app.
const estaConectado = (estado) => estado.isConnected !== false && estado.isInternetReachable !== false;
// En web no se usa NetInfo: no siempre se entera de los cortes, y React Query ya escucha los avisos del navegador.
if (Platform.OS !== 'web') {
  onlineManager.setEventListener((setOnline) => NetInfo.addEventListener((estado) => setOnline(estaConectado(estado))));
}
// Con internet, si el backend no responde (apagado o caído), el error dice "problema de nuestro lado"
// y no "revisá tu conexión", porque la conexión del alumno anda bien.
registrarDetectorInternet(() => onlineManager.isOnline());

const UN_DIA_MS = 24 * 60 * 60 * 1000;
const CLAVE_CACHE = 'melodikaQueryCache';

// React Query no sabe solo cuándo la app pasa a segundo plano: se lo avisamos con AppState para que las
// consultas periódicas (y los reintentos) esperen a que la app vuelva a estar a la vista
focusManager.setEventListener((avisarFoco) => {
  const suscripcion = AppState.addEventListener('change', (estado) => avisarFoco(estado === 'active'));
  return () => suscripcion.remove();
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000, // Dentro de este tiempo, volver a una pantalla no vuelve a pedir nada
      gcTime: UN_DIA_MS, // Tiene que ser >= al maxAge de la persistencia
      retry: debeReintentar, // Un reintento por conexión o servidor; los 4xx no (fallarían igual)
      refetchOnWindowFocus: false,
      // Pide aunque no haya internet: así la pantalla muestra el error con "Reintentar" en vez de quedarse
      // cargando para siempre (con el modo por defecto, la consulta se pausa en silencio sin conexión)
      networkMode: 'always',
      // Con networkMode 'always', React Query deja apagada la recarga al volver internet: hay que pedirla.
      // 'always' recarga también lo que se cargó hace poco, para que no quede a la vista un error viejo.
      refetchOnReconnect: 'always',
    },
  },
});

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: CLAVE_CACHE,
  throttleTime: 2000,
});

// Solo se guarda lo liviano y estable. Perfiles, rankings, grupos y solicitudes traen fotos en base64
// (unos 100 KB cada una, según el backend) y cambian seguido: quedan solo en memoria.
const CLAVES_PERSISTIDAS = ['mapa', 'resumen', 'canciones', 'cancion'];

// Versión de lo guardado: si una actualización de la app cambia la forma de los datos, se sube este número
// y la caché vieja se descarta sola en vez de leerse con la forma anterior.
const VERSION_CACHE = '1';

export const opcionesPersistencia = {
  persister,
  maxAge: UN_DIA_MS,
  buster: VERSION_CACHE,
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.state.status === 'success' && CLAVES_PERSISTIDAS.includes(query.queryKey[0]),
  },
};

// Al cerrar sesión no puede quedar nada de la cuenta anterior
export async function limpiarCache() {
  queryClient.clear();
  try {
    await AsyncStorage.removeItem(CLAVE_CACHE);
  } catch {
    // Si no se puede borrar, la caché se reemplaza sola en la próxima escritura
  }
}

// Los servicios llaman a esto después de crear/cambiar/borrar algo: lo que estaba en la caché
// con esos nombres vence y las pantallas que lo muestran lo vuelven a pedir.
export function invalidar(...claves) {
  claves.forEach((clave) => queryClient.invalidateQueries({ queryKey: [clave] }));
}

// Como invalidar, pero sin volver a pedirlo ya: se pide recién cuando se vuelve a mirar esa pantalla.
// Para cambios muy seguidos que afectan listas pesadas (cada mensaje enviado y la lista de grupos).
export function marcarViejo(...claves) {
  claves.forEach((clave) => queryClient.invalidateQueries({ queryKey: [clave], refetchType: 'none' }));
}
