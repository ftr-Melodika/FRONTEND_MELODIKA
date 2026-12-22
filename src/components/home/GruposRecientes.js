// Archivo: src/components/home/GruposRecientes.js
// "Tus grupos" en Inicio: los 3 donde se habló último, con el último mensaje. Tocar uno abre su chat;
// "Ver todos" abre Grupos. Sin grupos, invita a crear uno (mensaje centrado y más abajo).
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { AvatarUsuario } from '../ui/AvatarUsuario';
import { Button } from '../ui/Button';
import { EstadoLista } from '../ui/estados/EstadoLista';
import { vistaPrevia } from '../../utils/social/mensajesChat';
import { hayMensajeNuevo } from '../../utils/social/gruposVistos';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { Text } from '../ui/Texto';

// `estado`: lo que arma useInicio ({ cargando, error, reintentar, reintentando, lista, hayGrupos, vistos })
// Un puntito rosa marca los grupos con un mensaje que todavía no viste.
export function GruposRecientes({ estado, onAbrirGrupo, onVerTodos }) {
  return (
    <View>
      <View style={styles.encabezado}>
        <View style={styles.tituloBloque}>
          <Text style={styles.titulo}>Tus grupos</Text>
          <Text style={styles.subtitulo}>Los 3 más recientes</Text>
        </View>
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
      />

      {/* Sin grupos: el mensaje y el botón van centrados, más abajo */}
      {!estado.cargando && !estado.error && !estado.hayGrupos && (
        <View style={styles.sinGrupos}>
          <Text style={styles.sinGruposTexto}>Todavía no estás en ningún grupo.</Text>
          <Button title="Crear grupo" variant="secondary" onPress={onVerTodos} style={styles.sinGruposBoton} />
        </View>
      )}

      {!estado.cargando && !estado.error && estado.lista.map((grupo) => {
        const hayNuevo = hayMensajeNuevo(grupo, estado.vistos);
        return (
        <TouchableOpacity
          key={String(grupo.id)}
          style={styles.fila}
          onPress={() => onAbrirGrupo(grupo)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Abrir el chat de ${grupo.nombre}${hayNuevo ? ', mensaje nuevo' : ''}`}
        >
          <AvatarUsuario nombre={grupo.nombre} foto={grupo.fotoUrl} tamano={46} />
          <View style={styles.textos}>
            <Text style={styles.nombre} numberOfLines={1}>{grupo.nombre}</Text>
            <Text style={[styles.mensaje, hayNuevo && styles.mensajeNuevo]} numberOfLines={1}>{vistaPrevia(grupo.ultimoMensaje)}</Text>
          </View>
          {hayNuevo && <View style={styles.punto} />}
        </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 8 },
  sinGrupos: { alignItems: 'center', paddingTop: 40 },
  sinGruposTexto: { color: 'rgba(255,255,255,0.85)', fontSize: 17, textAlign: 'center' },
  sinGruposBoton: { width: 220, marginTop: 14 },
  tituloBloque: { flexShrink: 1 },
  titulo: { color: '#fff', fontSize: 20, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  subtitulo: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 1 },
  verTodos: { color: '#fff', fontSize: 15, textDecorationLine: 'underline' },
  fila: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 10,
    borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  textos: { flex: 1, minWidth: 0 },
  nombre: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  mensaje: { color: 'rgba(255,255,255,0.7)', fontSize: 15, marginTop: 2 },
  mensajeNuevo: { color: '#fff', fontWeight: 'bold' },
  punto: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#ff4d67', borderWidth: 1.5, borderColor: '#fff' },
});
