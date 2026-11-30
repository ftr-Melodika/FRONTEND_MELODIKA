// Archivo: plugins/withModalEnRecorte.js
// Ajuste nativo de Android (config plugin de Expo): deja que la ventana de los carteles (Modal) use
// la zona de la cámara de adelante. Con el celular acostado esa zona queda a un costado: la app se
// dibuja ahí, pero la ventana del modal no, y la cortina dejaba una franja sin tapar de ese lado.
//
// Pisa el tema que React Native usa para esa ventana (Theme.FullScreenDialog, en
// node_modules/react-native/ReactAndroid/src/main/res/views/modal/values/themes.xml): es el mismo,
// más windowLayoutInDisplayCutoutMode. Los recursos de la app tienen prioridad sobre los de las
// librerías. Va en values-v28 porque esa opción existe desde Android 9.
// Si se actualiza React Native, revisar que su tema siga teniendo estos mismos ítems.
//
// Solo funciona en la app instalada (build de desarrollo o de producción): Expo Go no usa ajustes nativos.
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const CARPETA = 'app/src/main/res/values-v28';
const ARCHIVO = 'modal_en_recorte.xml';

const TEMA = `<?xml version="1.0" encoding="utf-8"?>
<!-- Generado por plugins/withModalEnRecorte.js: no editar a mano -->
<resources>
  <style name="Theme.FullScreenDialog">
    <item name="android:windowNoTitle">true</item>
    <item name="android:windowIsFloating">false</item>
    <item name="android:windowBackground">@android:color/transparent</item>
    <item name="android:windowDrawsSystemBarBackgrounds">true</item>
    <item name="android:statusBarColor">@android:color/transparent</item>
    <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>
  </style>
</resources>
`;

module.exports = function withModalEnRecorte(config) {
  return withDangerousMod(config, [
    'android',
    async (configActual) => {
      const carpeta = path.join(configActual.modRequest.platformProjectRoot, CARPETA);
      fs.mkdirSync(carpeta, { recursive: true });
      fs.writeFileSync(path.join(carpeta, ARCHIVO), TEMA);
      return configActual;
    },
  ]);
};
