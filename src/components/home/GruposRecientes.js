// Archivo: src/components/home/GruposRecientes.js
// "Tus grupos" en Inicio: los 3 donde se habló último, con el último mensaje. Tocar uno abre su chat;
// "Ver todos" abre Grupos. Sin grupos, invita a crear uno.
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AvatarUsuario } from '../ui/AvatarUsuario';
import { EstadoLista } from '../ui/estados/EstadoLista';
import { vistaPrevia } from '../../utils/social/mensajesChat';
import { FUENTE_TITULO } from '../../theme/fuentes';

// `estado`: lo que arma useInicio ({ cargando, error, reintentar, reintentando, lista, hayGrupos })
export function GruposRecientes({ estado, onAbrirGrupo, onVerTodos }) {
  return (
    <View>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Tus grupos</Text>
        {estado.hayGrupos && (
          <TouchableOpacity onPress={onVerTodos} hitSlop={10} accessibilityRole="button" accessibilityLabel="Ver todos tus grupos">
            <Text style={styles.verTodos}>Ver todos</Text>
          </TouchableOpacity>
        )}
      </View>

      <EstadoLista
        cargando={estado.cargando}
        error={estado.error}
        onReintentar={estado.reintentar}
        reintentando={estado.reintentando}
        esqueleto={{ cantidad: 3, alto: 56 }}
        vacia={!estado.hayGrupos}
        vacio={{ texto: 'Todavía no estás en ningún grupo.', accion: { titulo: 'Crear grupo', onPress: onVerTodos } }}
      />

      {!estado.cargando && !estado.error && estado.lista.map((grupo) => (
        <TouchableOpacity
          key={String(grupo.id)}
          style={styles.fila}
          onPress={() => onAbrirGrupo(grupo)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Abrir el chat de ${grupo.nombre}`}
        >
          <AvatarUsuario nombre={grupo.nombre} foto={grupo.fotoUrl} tamano={38} />
          <View style={styles.textos}>
            <Text style={styles.nombre} numberOfLines={1}>{grupo.nombre}</Text>
            <Text style={styles.mensaje} numberOfLines={1}>{vistaPrevia(grupo.ultimoMensaje)}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 8 },
  titulo: { color: '#fff', fontSize: 17, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  verTodos: { color: '#fff', fontSize: 13, textDecorationLine: 'underline' },
  fila: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 10, marginBottom: 8,
    borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  textos: { flex: 1, minWidth: 0 },
  nombre: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  mensaje: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 1 },
});
