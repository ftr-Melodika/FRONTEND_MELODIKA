// Archivo: src/theme/fuentes.js
// La app usa dos letras que vienen adentro de la app: Montserrat en los títulos y Lato en los textos. Así
// se ve igual en iPhone y en cualquier Android (antes cada celular usaba su propia letra).
// Se cargan solo los grosores que se usan, cada uno por su subruta: importar los paquetes enteros metería
// todos los archivos en la app. App.js los carga al arrancar con `FUENTES_A_CARGAR`, antes de mostrar nada.
// Los textos toman la letra y el grosor solos (ver `components/ui/Texto.js` y `utils/fuentePorPeso.js`);
// los títulos la piden con `fontFamily: FUENTE_TITULO`.

import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import { Lato_400Regular } from '@expo-google-fonts/lato/400Regular';
import { Lato_700Bold } from '@expo-google-fonts/lato/700Bold';
import { Lato_900Black } from '@expo-google-fonts/lato/900Black';
import {
  MONTSERRAT_SEMIBOLD,
  MONTSERRAT_BOLD,
  LATO_REGULAR,
  LATO_BOLD,
  LATO_BLACK,
} from '../utils/fuentePorPeso';

export const FUENTE_TITULO = MONTSERRAT_BOLD;

export const FUENTES_A_CARGAR = {
  [MONTSERRAT_SEMIBOLD]: Montserrat_600SemiBold,
  [MONTSERRAT_BOLD]: Montserrat_700Bold,
  [LATO_REGULAR]: Lato_400Regular,
  [LATO_BOLD]: Lato_700Bold,
  [LATO_BLACK]: Lato_900Black,
};
