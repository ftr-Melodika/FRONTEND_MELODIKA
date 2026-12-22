// Archivo: src/theme/fuentes.js
// Toda la app usa Montserrat, que viene adentro de la app: así se ve igual en iPhone y en cualquier Android
// (antes cada celular usaba su propia letra y los títulos eran Georgia en iOS y 'serif' en Android).
// Se cargan solo 5 grosores (400, 500, 600, 700 y 800), cada uno por su subruta: importar el paquete entero
// metería los 18 archivos en la app. App.js los carga al arrancar con `FUENTES_A_CARGAR`, antes de mostrar nada.
// Los textos toman el grosor que corresponde solos (ver `components/ui/Texto.js` y `utils/fuentePorPeso.js`);
// `FUENTE_TITULO` es Montserrat negrita y queda para los títulos que la piden explícitamente.

import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import { Montserrat_800ExtraBold } from '@expo-google-fonts/montserrat/800ExtraBold';
import {
  MONTSERRAT_REGULAR,
  MONTSERRAT_MEDIUM,
  MONTSERRAT_SEMIBOLD,
  MONTSERRAT_BOLD,
  MONTSERRAT_EXTRABOLD,
} from '../utils/fuentePorPeso';

export const FUENTE_TITULO = MONTSERRAT_BOLD;

export const FUENTES_A_CARGAR = {
  [MONTSERRAT_REGULAR]: Montserrat_400Regular,
  [MONTSERRAT_MEDIUM]: Montserrat_500Medium,
  [MONTSERRAT_SEMIBOLD]: Montserrat_600SemiBold,
  [MONTSERRAT_BOLD]: Montserrat_700Bold,
  [MONTSERRAT_EXTRABOLD]: Montserrat_800ExtraBold,
};
