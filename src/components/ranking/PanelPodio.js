// Archivo: src/components/ranking/PanelPodio.js
// El panel de "Mis rankings" con el ranking elegido: cómo venís, el podio y el botón al ranking completo.
import { View, StyleSheet, ScrollView } from 'react-native';
import { PodioRanking } from './PodioRanking';
import { Button } from '../ui/Button';
import { EstadoLista } from '../ui/estados/EstadoLista';
import { useRankingGrupo, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { fraseDeDistancia } from '../../utils/social/ranking';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

export function PanelPodio({ perfilId, grupoId, onVerCompleto }) {
  const consulta = useRankingGrupo(perfilId, grupoId);
  useActualizarAlEnfocar(consulta);
  const participantes = consulta.data?.participantes ?? [];
  const error = mensajeError(consulta);
  const frase = fraseDeDistancia(participantes, perfilId);
  const hayPodio = !consulta.isPending && !error && participantes.length > 0;

  return (
    <ScrollView style={styles.panel} contentContainerStyle={styles.contenido}>
      <View style={styles.arriba}>
        <View style={styles.fraseCaja}>
          {!!frase && <Text style={styles.frase}>{frase}</Text>}
        </View>
        <Button title="Ver ranking completo" iconoDerecha="adelante" onPress={onVerCompleto} tamano="chico" style={styles.boton} />
      </View>
      <EstadoLista
        cargando={consulta.isPending}
        error={error}
        onReintentar={() => consulta.refetch()}
        reintentando={consulta.isFetching}
        esqueleto={{ cantidad: 3, alto: 48 }}
        vacia={participantes.length === 0}
        vacio={{ texto: 'Nadie aceptó la invitación todavía.' }}
      />
      {hayPodio && <PodioRanking participantes={participantes} miId={perfilId} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 2.2, backgroundColor: 'rgba(30,26,92,0.88)', borderRadius: 16, borderWidth: 1.5, borderColor: COLORES.lila },
  // El podio se apoya abajo; si la pantalla es muy baja, el panel se desliza
  contenido: { flexGrow: 1, justifyContent: 'space-between', gap: 10, paddingTop: 12, paddingHorizontal: 14 },
  arriba: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fraseCaja: { flex: 1 },
  frase: { color: '#fff', fontSize: 13, textAlign: 'center' },
  boton: { width: 'auto' },
});
