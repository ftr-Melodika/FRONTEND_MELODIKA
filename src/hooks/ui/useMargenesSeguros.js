// Archivo: src/hooks/ui/useMargenesSeguros.js
// Márgenes laterales que esquivan el recorte de la cámara y las barras del sistema en horizontal.
// Devuelve un estilo listo para poner en el contenedor de la pantalla: nunca menos de `minimo` px
// de cada lado, o más si el celular tiene un recorte (notch) en ese borde.
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MARGEN_MINIMO = 20;

export function useMargenesSeguros(minimo = MARGEN_MINIMO) {
  const insets = useSafeAreaInsets();
  return { paddingLeft: Math.max(insets.left, minimo), paddingRight: Math.max(insets.right, minimo) };
}
