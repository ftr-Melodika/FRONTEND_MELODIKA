// Archivo: src/screens/perfil/MiPerfilScreen.js
// Mi perfil: a la izquierda la "credencial de músico" del perfil activo; a la derecha sus opciones en tarjetas,
// agrupadas en "Tu perfil" y "Tu cuenta". "Cerrar sesión" va chico abajo, para no tocarlo sin querer.
// Se abre desde el menú lateral (tocando la foto o "Mi perfil").
import { useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Background } from '../../components/ui/Background';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { TarjetaMusico } from '../../components/perfil/TarjetaMusico';
import { TarjetaOpcion } from '../../components/perfil/TarjetaOpcion';
import { COLORES_ICONO } from '../../components/icono/Icono';
import { AuthContext } from '../../context/AuthContext';
import { usePerfil } from '../../hooks/useConsultas';
import { useAvisos } from '../../hooks/useAvisos';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { FUENTE_TITULO } from '../../theme/fuentes';

export function MiPerfilScreen({ navigation }) {
  const margenes = useMargenesSeguros();
  const { perfil, logout } = useContext(AuthContext);
  const { mostrarAlerta } = useAvisos();
  // La privacidad real (la copia de la sesión puede estar vieja); mientras llega se usa la de la sesión
  const consultaPerfil = usePerfil(perfil?.id);
  const esPublico = consultaPerfil.data?.esPublico ?? perfil?.esPublico;

  const cambiarPerfil = () => navigation.reset({ index: 0, routes: [{ name: 'SelectUser' }] });

  const pedirCerrarSesion = () => mostrarAlerta(
    '¿Cerrar sesión?',
    'Para volver a usar la app vas a tener que iniciar sesión de nuevo.',
    [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => logout() },
    ]
  );

  return (
    <Background>
      <View style={[styles.contenedor, margenes]}>
        <ScreenHeader title="Mi perfil" />

        <View style={styles.columnas}>
          <View style={styles.columnaCredencial}>
            <TarjetaMusico perfil={perfil} esPublico={esPublico} />
          </View>

          <ScrollView style={styles.columnaOpciones} contentContainerStyle={styles.opcionesContenido} showsVerticalScrollIndicator={false}>
            <Text style={styles.grupo}>Tu perfil</Text>
            <View style={styles.fila}>
              <TarjetaOpcion
                icono="lapiz"
                titulo="Editar perfil"
                detalle="Nombre, foto, fecha, zurdo y privacidad"
                onPress={() => navigation.navigate('EditUser', { perfilAEditar: perfil })}
              />
              <TarjetaOpcion
                icono="ojo"
                acento={COLORES_ICONO.celeste}
                titulo="Cómo me ven"
                detalle="Tu perfil como lo ven los demás"
                onPress={() => navigation.navigate('PerfilPublico', { perfilId: perfil?.id })}
              />
            </View>

            <Text style={styles.grupo}>Tu cuenta</Text>
            <View style={styles.fila}>
              <TarjetaOpcion
                icono="candado"
                acento={COLORES_ICONO.oro}
                titulo="Ajustes de cuenta"
                detalle="Correo, contraseña, bloqueados"
                onPress={() => navigation.navigate('AjustesCuenta')}
              />
              <TarjetaOpcion
                icono="cambiar"
                acento={COLORES_ICONO.verde}
                titulo="Cambiar de perfil"
                detalle="Elegí quién va a tocar"
                onPress={cambiarPerfil}
              />
            </View>

            <TouchableOpacity style={styles.cerrarSesion} onPress={pedirCerrarSesion} hitSlop={10} accessibilityRole="button">
              <Text style={styles.cerrarSesionTexto}>Cerrar sesión</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, paddingTop: 15 },
  columnas: { flex: 1, flexDirection: 'row', gap: 20 },
  columnaCredencial: { width: '34%', maxWidth: 320, justifyContent: 'center', paddingBottom: 15 },
  columnaOpciones: { flex: 1 },
  opcionesContenido: { paddingBottom: 20 },
  grupo: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 6, marginBottom: 8 },
  fila: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  cerrarSesion: { alignSelf: 'center', marginTop: 10, paddingVertical: 6 },
  cerrarSesionTexto: { color: 'rgba(255,255,255,0.7)', fontSize: 14, textDecorationLine: 'underline' },
});
