// Archivo: src/components/grupos/PanelRanking.js
// La pestaña "Ranking" de la columna derecha del chat.
import { View, FlatList, StyleSheet } from 'react-native';
import { Button } from '../ui/Button';
import { EstadoError } from '../ui/estados/EstadoError';
import { SIN_RANKING, SOLICITUD_ENVIADA } from '../../utils/social/mensajesChat';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

export function PanelRanking({ ranking, error, onReintentar, miId, puedeInvitar, accionRanking, onVerRanking, onAceptarRanking, onInvitarRanking }) {
  // Sin la respuesta del servidor no se sabe si el ranking existe: no se ofrece crearlo
  if (error) {
    return (
      <View style={styles.flex}>
        <EstadoError mensaje={error} onReintentar={() => onReintentar()} style={styles.error} />
      </View>
    );
  }
  if (ranking === SIN_RANKING) {
    return (
      <View style={styles.flex}>
        <Text style={styles.ayuda}>Cargando el ranking...</Text>
      </View>
    );
  }

  return (
    <>
      {!ranking.activo && (
        <Text style={styles.ayuda}>
          {puedeInvitar
            ? 'Todavía no hay ranking. Invitá al grupo: cada uno entra al aceptar.'
            : 'Todavía no hay ranking. En este grupo solo los admins pueden invitar.'}
        </Text>
      )}
      {ranking.activo && !ranking.unido && (
        <Text style={styles.ayuda}>
          {ranking.solicitudPendiente ? SOLICITUD_ENVIADA : 'El grupo tiene un ranking. Aceptá para competir por XP.'}
        </Text>
      )}
      {ranking.activo && (
        <FlatList
          style={styles.flex}
          data={ranking.participantes}
          keyExtractor={(p) => String(p.id)}
          ListEmptyComponent={<Text style={styles.ayuda}>Nadie aceptó todavía.</Text>}
          renderItem={({ item }) => (
            <View style={[styles.puesto, item.id === miId && styles.puestoMio]}>
              <Text style={styles.puestoNumero}>#{item.posicion}</Text>
              <Text style={styles.puestoNombre} numberOfLines={1}>@{item.username}{item.id === miId ? ' (vos)' : ''}</Text>
              <Text style={styles.puestoXp}>{item.xp ?? 0} XP</Text>
            </View>
          )}
        />
      )}
      {ranking.unido ? (
        <Button title="Ver ranking completo" variant="secondary" onPress={onVerRanking} tamano="chico" style={styles.boton} />
      ) : ranking.activo ? (
        !ranking.solicitudPendiente && (
          <Button title="Aceptar y entrar" onPress={onAceptarRanking} loading={accionRanking} tamano="chico" style={styles.boton} />
        )
      ) : puedeInvitar ? (
        <Button title="Invitar a ranking" onPress={onInvitarRanking} loading={accionRanking} tamano="chico" style={styles.boton} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  error: { paddingHorizontal: 0, paddingVertical: 4 },
  ayuda: { color: 'rgba(255,255,255,0.75)', fontSize: 12, textAlign: 'center', marginVertical: 6 },
  puesto: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  puestoMio: { backgroundColor: 'rgba(178,140,255,0.15)', borderRadius: 6 },
  puestoNumero: { color: '#fff', fontSize: 12, fontWeight: 'bold', width: 26 },
  puestoNombre: { color: '#fff', fontSize: 12, flex: 1 },
  puestoXp: { color: COLORES.verde, fontSize: 12, fontWeight: 'bold' },
  boton: { marginTop: 8 },
});
