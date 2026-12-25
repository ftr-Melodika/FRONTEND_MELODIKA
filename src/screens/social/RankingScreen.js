// Archivo: src/screens/social/RankingScreen.js
// Los rankings en los que participo, uno por grupo: a la izquierda la lista y a la derecha el podio
// del elegido. Ya no hay ranking global: se entra aceptando la invitación del chat de un grupo.
import { useContext, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { EstadoLista } from '../../components/ui/estados/EstadoLista';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { PanelPodio } from '../../components/ranking/PanelPodio';
import { AuthContext } from '../../context/AuthContext';
import { useMisRankings, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';

const textoParticipantes = (n) => `${n ?? 0} ${n === 1 ? 'participante' : 'participantes'}`;

export function RankingScreen({ navigation }) {
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  // Con caché: si ya se vio, aparece al instante y se actualiza en segundo plano
  const consulta = useMisRankings(perfil?.id);
  useActualizarAlEnfocar(consulta);
  const rankings = consulta.data ?? [];
  const loading = !!perfil?.id && consulta.isPending; // Sin perfil la consulta no arranca
  const error = mensajeError(consulta);
  // Sin rankings, el aviso va en el medio de la pantalla en vez de arriba
  const sinRankings = !loading && !error && rankings.length === 0;

  // Sin elegir ninguno (o si el elegido ya no está) se muestra el primero
  const [grupoElegido, setGrupoElegido] = useState(null);
  const elegido = rankings.find((r) => r.grupoId === grupoElegido) ?? rankings[0];

  const abrir = (item) => navigation.navigate('RankingGrupo', { grupoId: item.grupoId, nombre: item.rankingNombre || item.grupoNombre });

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title="Mis rankings" />

        <View style={sinRankings ? styles.centro : null}>
          <EstadoLista
            cargando={loading}
            error={error}
            onReintentar={() => consulta.refetch()}
            reintentando={consulta.isFetching}
            esqueleto={{ cantidad: 4, alto: 62 }}
            vacia={rankings.length === 0}
            vacio={{
              texto: 'Todavía no estás en ningún ranking. Invitá a tus amigos desde el chat de un grupo, o aceptá una invitación.',
              accion: { titulo: 'Ir a mis grupos', onPress: () => navigation.navigate('Grupos') },
            }}
          />
        </View>
        {!!elegido && (
          <View style={styles.columnas}>
          <FlatList
            style={styles.lista}
            data={rankings}
            keyExtractor={(item) => String(item.grupoId)}
            contentContainerStyle={{ paddingBottom: 20 }}
            initialNumToRender={10}
            windowSize={5}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.fila, item.grupoId === elegido.grupoId && styles.filaElegida]}
                onPress={() => setGrupoElegido(item.grupoId)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{ selected: item.grupoId === elegido.grupoId }}
              >
                <View style={styles.textos}>
                  <Text style={styles.nombre} numberOfLines={1}>{item.rankingNombre || item.grupoNombre}</Text>
                  <Text style={styles.detalle}>{textoParticipantes(item.totalParticipantes)}</Text>
                </View>
                {!!item.miPosicion && <Text style={styles.posicion}>#{item.miPosicion}</Text>}
              </TouchableOpacity>
            )}
          />
          <PanelPodio
            key={elegido.grupoId}
            perfilId={perfil.id}
            grupoId={elegido.grupoId}
            onVerCompleto={() => abrir(elegido)}
          />
          </View>
        )}
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, width: '100%' },
  centro: { flex: 1, justifyContent: 'center', alignSelf: 'center', maxWidth: 520, paddingBottom: 40 },
  columnas: { flex: 1, flexDirection: 'row', gap: 14 },
  lista: { flex: 1 },
  filaElegida: { borderColor: COLORES.amarillo, borderWidth: 2 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  textos: { flex: 1, minWidth: 0 },
  nombre: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  detalle: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
  posicion: { color: COLORES.verde, fontSize: 18, fontWeight: 'bold' },
});
