// Archivo: src/components/avisos/ModalNotificaciones.js
// La ventana de la campanita: todas las notificaciones en una lista que se desliza. Tocar una cierra la
// ventana y lleva a donde corresponde. Se monta solo mientras está abierta.
import { ScrollView, TouchableOpacity, View, ActivityIndicator, StyleSheet } from 'react-native';
import { ModalPanel } from '../ui/tarjetas/ModalTarjeta';
import { EstadoError } from '../ui/estados/EstadoError';
import { EstadoVacio } from '../ui/estados/EstadoLista';
import { Icono } from '../icono/Icono';
import { useNotificaciones } from '../../hooks/useNotificaciones';
import { useAbrirPendiente } from '../../hooks/leccion/useAbrirPendiente';
import { useAccion } from '../../hooks/ui/useAccion';
import { TIPOS_NOTIFICACION } from '../../utils/inicio';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

const ICONOS = {
  [TIPOS_NOTIFICACION.SOLICITUDES]: 'amigos',
  [TIPOS_NOTIFICACION.MENSAJE]: 'chat',
  [TIPOS_NOTIFICACION.PENDIENTE]: 'guitarra',
};

export function ModalNotificaciones({ perfilId, navigation, onCerrar }) {
  const { lista, cargando, error, reintentando, reintentar } = useNotificaciones(perfilId);
  const abrirPendiente = useAbrirPendiente(perfilId, navigation);
  const { ocupado, enCurso, error: errorAlAbrir, ejecutar } = useAccion();

  const abrir = (notificacion) => {
    if (notificacion.tipo === TIPOS_NOTIFICACION.PENDIENTE) {
      ejecutar(() => abrirPendiente(notificacion.pendiente, onCerrar), { clave: notificacion.id, quedaOcupado: true });
      return;
    }
    onCerrar();
    if (notificacion.tipo === TIPOS_NOTIFICACION.MENSAJE) {
      navigation.navigate('GrupoChat', { grupoId: notificacion.grupoId, nombre: notificacion.titulo });
    } else {
      navigation.navigate('Solicitudes');
    }
  };

  return (
    <ModalPanel titulo="Notificaciones" onCerrar={onCerrar}>
      <ScrollView contentContainerStyle={styles.lista}>
        {!!error && <EstadoError mensaje={error} onReintentar={reintentar} reintentando={reintentando} />}
        {!!errorAlAbrir && <Text style={styles.error}>{errorAlAbrir}</Text>}
        {lista.map((notificacion) => (
          <TouchableOpacity
            key={notificacion.id}
            style={styles.item}
            onPress={() => abrir(notificacion)}
            disabled={ocupado}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Icono nombre={ICONOS[notificacion.tipo]} tamano={22} />
            <View style={styles.textos}>
              <Text style={styles.titulo} numberOfLines={1}>{notificacion.titulo}</Text>
              {!!notificacion.detalle && <Text style={styles.detalle} numberOfLines={2}>{notificacion.detalle}</Text>}
            </View>
            {enCurso === notificacion.id ? <ActivityIndicator color="#fff" /> : <Icono nombre="adelante" tamano={16} />}
          </TouchableOpacity>
        ))}
        {cargando && <ActivityIndicator color="#fff" size="large" style={styles.cargando} />}
        {!cargando && !error && lista.length === 0 && <EstadoVacio texto="No tenés notificaciones nuevas." />}
      </ScrollView>
    </ModalPanel>
  );
}

const styles = StyleSheet.create({
  lista: { paddingBottom: 8, gap: 8 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, paddingHorizontal: 14,
    borderRadius: 14, borderWidth: 1, borderColor: COLORES.lila, backgroundColor: 'rgba(178, 140, 255, 0.14)',
  },
  textos: { flex: 1 },
  titulo: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  detalle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },
  error: { color: COLORES.amarillo, fontSize: 13, textAlign: 'center' },
  cargando: { marginTop: 16 },
});
