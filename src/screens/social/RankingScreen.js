// Archivo: src/screens/social/RankingScreen.js
// Los rankings en los que participo, uno por grupo. Ya no hay ranking global:
// se entra aceptando la invitación que alguien manda al chat de un grupo.
import { useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { ListaSkeleton } from '../../components/ui/Skeleton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { EstadoError } from '../../components/avisos/EstadoError';
import { EstadoVacio } from '../../components/avisos/EstadoVacio';
import { AuthContext } from '../../context/AuthContext';
import { useMisRankings, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';

const textoParticipantes = (n) => `${n ?? 0} ${n === 1 ? 'participante' : 'participantes'}`;

export function RankingScreen({ navigation }) {
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  // Con caché: si ya se vio, aparece al instante y se actualiza en segundo plano
  const consulta = useMisRankings(perfil?.id);
  useActualizarAlEnfocar(consulta);
  const rankings = consulta.data ?? [];
  // Sin perfil la consulta no arranca: no se deja el esqueleto para siempre
  const loading = !!perfil?.id && consulta.isPending;
  const error = mensajeError(consulta);

  const abrir = (item) => navigation.navigate('RankingGrupo', { grupoId: item.grupoId, nombre: item.rankingNombre || item.grupoNombre });

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title="Mis rankings" />

        <EstadoError mensaje={error} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />
        {!loading && !error && rankings.length === 0 && (
          <EstadoVacio
            mensaje="Todavía no estás en ningún ranking. Invitá a tus amigos desde el chat de un grupo, o aceptá una invitación."
            textoAccion="Ir a mis grupos"
            onAccion={() => navigation.navigate('Grupos')}
          />
        )}

        {loading && <ListaSkeleton cantidad={4} alto={62} />}
        <FlatList
          data={rankings}
          keyExtractor={(item) => String(item.grupoId)}
          contentContainerStyle={{ paddingBottom: 20 }}
          initialNumToRender={10}
          windowSize={5}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.fila} onPress={() => abrir(item)} activeOpacity={0.7}>
              <View style={styles.textos}>
                <Text style={styles.nombre} numberOfLines={1}>{item.rankingNombre || item.grupoNombre}</Text>
                <Text style={styles.detalle}>{textoParticipantes(item.totalParticipantes)}</Text>
              </View>
              {!!item.miPosicion && <Text style={styles.posicion}>#{item.miPosicion}</Text>}
            </TouchableOpacity>
          )}
        />
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, width: '100%' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  textos: { flex: 1, minWidth: 0 },
  nombre: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  detalle: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
  posicion: { color: '#a3fba3', fontSize: 18, fontWeight: 'bold' },
});
