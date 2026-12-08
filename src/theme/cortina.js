// Archivo: src/theme/cortina.js
// La cortina oscura detrás de los carteles (Modal).
// En Android, con la barra de arriba oculta, la ventana del modal se acomoda corrida y una cortina
// dibujada por nosotros dejaba una franja sin tapar. Ahí el modal no es transparente: Android oscurece
// él mismo toda la pantalla detrás (al 50 %) y nuestra cortina va transparente para no oscurecer doble.
// La zona de la cámara la cubre el ajuste nativo de plugins/withModalEnRecorte.js (solo en la app
// instalada, no en Expo Go). En iOS y web sigue la cortina propia.
import { Platform } from 'react-native';

const CORTINA_DEL_SISTEMA = Platform.OS === 'android';

// Para pasarle al <Modal> en lugar de `transparent`
// La app es apaisada, pero iOS cierra con un error si el cartel no admite la orientación actual
export const ORIENTACIONES_MODAL = ['landscape', 'landscape-left', 'landscape-right', 'portrait'];
export const PROPS_CORTINA = {
  transparent: !CORTINA_DEL_SISTEMA,
  backdropColor: 'transparent',
  supportedOrientations: ORIENTACIONES_MODAL,
};

// El color de la cortina propia: en Android, transparente (la pone el sistema)
export const colorCortina = (color) => (CORTINA_DEL_SISTEMA ? 'transparent' : color);
