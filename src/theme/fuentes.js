// Archivo: src/theme/fuentes.js
// La fuente de los títulos viene adentro de la app, así se ve igual en iPhone y en Android. Es la misma
// letra 'serif' que trae Android (Noto Serif 1.07 en negrita, el archivo de AOSP, con licencia OFL en
// assets/fonts/OFL.txt): ojo, la Noto Serif de Google Fonts (2.x) es otro diseño.
// Antes cada uno usaba la suya: Georgia en iOS y 'serif' en Android ('serif' no existe en iOS y en Expo Go la
// app se caía). App.js la carga al arrancar con `FUENTES_A_CARGAR`, antes de mostrar nada.

export const FUENTE_TITULO = 'NotoSerifAndroid-Bold';

export const FUENTES_A_CARGAR = { [FUENTE_TITULO]: require('../../assets/fonts/NotoSerif-Bold.ttf') };
