// Archivo: src/components/ui/AvatarUsuario.js
// Foto de un usuario, o su inicial si no tiene foto o no se pudo cargar.
import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image'; // Decodifica fuera del hilo principal y guarda las fotos en caché
import { COLORES } from '../../theme/colores';
import { Text } from './Texto';

// `style` se suma a la foto y a la inicial (en la inicial manda el fondo violeta).
// `tamanoInicial`: tamaño de la letra, si no se quiere el proporcional.
export function AvatarUsuario({ nombre, foto, tamano = 44, tamanoInicial = tamano * 0.42, style }) {
  const [urlRota, setUrlRota] = useState(null); // Cuál falló: si cambia la foto, se vuelve a intentar
  const circulo = { width: tamano, height: tamano, borderRadius: tamano / 2 };

  if (foto && foto !== urlRota) {
    return <Image source={{ uri: foto }} style={[styles.base, circulo, style]} onError={() => setUrlRota(foto)} />;
  }
  return (
    <View style={[styles.base, circulo, style, styles.sinFoto]}>
      <Text style={[styles.inicial, { fontSize: tamanoInicial }]}>{(nombre || '?').charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, borderColor: COLORES.lila },
  sinFoto: { backgroundColor: COLORES.lila, justifyContent: 'center', alignItems: 'center' },
  inicial: { color: '#fff', fontWeight: 'bold' },
});
