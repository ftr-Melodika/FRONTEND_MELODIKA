// Archivo: src/components/perfil/TarjetaMusico.js
// La "credencial de músico" de Mi perfil: foto grande con aro de color, nombre, @usuario, XP, racha y si el
// perfil es público o privado (`esPublico` puede ser undefined mientras no se sabe: entonces no se muestra).
import { View, StyleSheet } from 'react-native';
import { AvatarUsuario } from '../ui/AvatarUsuario';
import { TextoConIcono, COLORES_ICONO } from '../icono/Icono';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const TAMANO_FOTO = 96;
const GROSOR_ARO = 3;

export function TarjetaMusico({ perfil, esPublico }) {
  const nombre = perfil?.nombre || 'Usuario';
  const racha = perfil?.racha ?? 0;
  return (
    <View style={styles.tarjeta}>
      <View style={styles.aro}>
        <AvatarUsuario nombre={nombre} foto={perfil?.avatarUrl} tamano={TAMANO_FOTO} tamanoInicial={40} />
      </View>
      <Text style={styles.nombre} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{nombre}</Text>
      {!!perfil?.username && <Text style={styles.usuario} numberOfLines={1}>@{perfil.username}</Text>}

      <View style={styles.datos}>
        <View style={styles.chip}>
          <TextoConIcono nombre="rayo" tamano={16} acento={COLORES_ICONO.rayo} style={styles.chipTexto}>{perfil?.xp ?? 0} XP</TextoConIcono>
        </View>
        <View style={styles.chip}>
          <TextoConIcono nombre="llama" tamano={16} acento={COLORES_ICONO.llama} style={styles.chipTexto}>{racha} {racha === 1 ? 'día' : 'días'}</TextoConIcono>
        </View>
      </View>

      {typeof esPublico === 'boolean' && (
        <TextoConIcono nombre={esPublico ? 'globo' : 'candado'} tamano={14} style={styles.privacidad} contenedorStyle={styles.privacidadFila}>
          {esPublico ? 'Perfil público' : 'Perfil privado'}
        </TextoConIcono>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    alignItems: 'center', justifyContent: 'center', paddingVertical: 18, paddingHorizontal: 16, borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  aro: {
    padding: GROSOR_ARO + 2, borderRadius: TAMANO_FOTO, borderWidth: GROSOR_ARO, borderColor: COLORES.lila,
    shadowColor: COLORES.lila, shadowOpacity: 0.6, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 6,
  },
  nombre: { color: '#fff', fontSize: 22, fontWeight: 'bold', fontFamily: FUENTE_TITULO, marginTop: 10, maxWidth: '100%' },
  usuario: { color: 'rgba(255,255,255,0.6)', fontSize: 14, marginTop: 2 },
  datos: { flexDirection: 'row', gap: 8, marginTop: 12 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  chipTexto: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  privacidadFila: { marginTop: 10 },
  privacidad: { color: 'rgba(255,255,255,0.75)', fontSize: 13 },
});
