// Archivo: src/components/perfil/ProfileAvatar.js
import { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image'; // Decodifica fuera del hilo principal y guarda las fotos en caché
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

export function ProfileAvatar({ nombre, foto, isAddButton, onPress }) {
  // Si no hay nombre (es el botón de agregar) usamos el signo +
  const inicial = nombre ? nombre.charAt(0).toUpperCase() : '+';
  // Se guarda cuál falló: si cambia la url, se vuelve a intentar
  const [fotoRota, setFotoRota] = useState(null);
  const mostrarFoto = !isAddButton && foto && fotoRota !== foto;

  return (
    <TouchableOpacity style={styles.profileWrapper} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.avatarCircle, isAddButton && styles.addCircle]}>
        {mostrarFoto ? (
          <Image source={{ uri: foto }} style={styles.avatarImage} onError={() => setFotoRota(foto)} />
        ) : (
          <Text style={[styles.avatarText, isAddButton && styles.addIconText]}>
            {inicial}
          </Text>
        )}
      </View>
      <Text style={styles.profileName} numberOfLines={1}>
        {nombre || 'Nuevo perfil'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  profileWrapper: { alignItems: 'center', width: 100 },
  avatarCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORES.lila, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6, marginBottom: 12, overflow: 'hidden' },
  // Sin sombra: en Android, con el fondo transparente se veía como un octágono gris adentro del círculo
  addCircle: { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderColor: 'rgba(255, 255, 255, 0.4)', borderStyle: 'dashed', elevation: 0, shadowOpacity: 0 },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontSize: 48, color: '#fff', fontWeight: 'bold' },
  addIconText: { fontSize: 54, fontWeight: '300', marginTop: -4 },
  profileName: { fontSize: 16, color: '#fff', fontWeight: '600', textAlign: 'center' },
});
