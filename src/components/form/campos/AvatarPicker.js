// Archivo: src/components/form/campos/AvatarPicker.js
// Elegir la foto de perfil desde la galería del teléfono.
// La imagen se recorta cuadrada, se achica a 256px y se manda al backend como data URI (base64)
// en el mismo campo avatarUrl, así no hace falta un servidor de archivos aparte.
import { Icono } from '../../icono/Icono';
import { useState } from 'react';
import { View, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Image } from 'expo-image'; // Igual que el resto de los avatares: decodifica fuera del hilo principal y guarda en caché
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useAvisos } from '../../../hooks/useAvisos';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';

const TAMANO_FINAL = 256;
const TEXTO_PERMISO = 'Necesitamos acceso a tus fotos para elegir la imagen de perfil.';

export function AvatarPicker({ value, onChange, nombre, textoPermiso = TEXTO_PERMISO }) {
  const [procesando, setProcesando] = useState(false);
  const { mostrarAlerta } = useAvisos();
  const inicial = nombre ? nombre.trim().charAt(0).toUpperCase() : null;

  const elegirFoto = async () => {
    let resultado;
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        mostrarAlerta('Necesitamos permiso', textoPermiso);
        return;
      }

      resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
    } catch (error) {
      console.log('Error abriendo la galería:', error);
      mostrarAlerta('No pudimos abrir tus fotos', 'Probá de nuevo en un rato.');
      return;
    }
    if (resultado.canceled || !resultado.assets?.length) return;

    setProcesando(true);
    try {
      // Achicamos la imagen para que pese poco (unos pocos KB)
      const contexto = ImageManipulator.manipulate(resultado.assets[0].uri);
      contexto.resize({ width: TAMANO_FINAL, height: TAMANO_FINAL });
      const imagen = await contexto.renderAsync();
      const guardada = await imagen.saveAsync({ compress: 0.7, format: SaveFormat.JPEG, base64: true });
      // El backend no acepta espacios ni saltos de línea dentro del base64
      onChange(`data:image/jpeg;base64,${guardada.base64.replace(/\s/g, '')}`);
    } catch (error) {
      console.log('Error procesando la foto:', error);
      mostrarAlerta('No pudimos usar esa foto', 'Probá con otra imagen.');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={elegirFoto} activeOpacity={0.8} style={styles.circulo} disabled={procesando}>
        {procesando ? (
          <ActivityIndicator color="#fff" />
        ) : value ? (
          <Image source={{ uri: value }} style={styles.imagen} />
        ) : (
          inicial ? <Text style={styles.inicial}>{inicial}</Text> : <Icono nombre="sonrisa" tamano={46} />
        )}
        <View style={styles.camara}>
          <Icono nombre="camara" tamano={18} />
        </View>
      </TouchableOpacity>

      <View style={styles.acciones}>
        <TouchableOpacity onPress={elegirFoto} disabled={procesando}>
          <Text style={styles.link}>{value ? 'Cambiar foto' : 'Elegir foto (opcional)'}</Text>
        </TouchableOpacity>
        {!!value && (
          <TouchableOpacity onPress={() => onChange('')} disabled={procesando}>
            <Text style={[styles.link, styles.quitar]}>Quitar</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginBottom: 14 },
  circulo: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORES.lila, borderWidth: 3, borderColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  imagen: { width: '100%', height: '100%', borderRadius: 45 },
  inicial: { color: '#fff', fontSize: 38, fontWeight: 'bold' },
  camara: { position: 'absolute', right: -4, bottom: -4, width: 32, height: 32, borderRadius: 16, backgroundColor: '#3E3876', borderWidth: 2, borderColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  acciones: { flexDirection: 'row', gap: 18, marginTop: 8 },
  link: { color: '#fff', fontSize: 14, textDecorationLine: 'underline' },
  quitar: { color: '#ff9eaa' },
});
