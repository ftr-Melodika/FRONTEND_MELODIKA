// Archivo: src/screens/social/RankingGrupoScreen.js
// Ranking de XP entre los miembros de un grupo que aceptaron la invitación.
import { Icono, TextoConIcono, COLORES_ICONO } from '../../components/icono/Icono';
import { useContext, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { EstadoLista } from '../../components/ui/EstadoLista';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { Button } from '../../components/ui/Button';
import { BotonConfirmar } from '../../components/ui/BotonConfirmar';
import { EditarRankingModal } from '../../components/ranking/EditarRankingModal';
import { AuthContext } from '../../context/AuthContext';
import { useRankingGrupo, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { useServicioRankings } from '../../hooks/useServicios';
import { useAccion } from '../../hooks/ui/useAccion';
import { COLORES } from '../../theme/colores';

const MEDALLAS = [
  { nombre: 'medalla1', acento: COLORES_ICONO.oro },
  { nombre: 'medalla2', acento: COLORES_ICONO.plata },
  { nombre: 'medalla3', acento: COLORES_ICONO.bronce },
];

export function RankingGrupoScreen({ route, navigation }) {
  const rankingsService = useServicioRankings();
  const { grupoId, nombre: nombreGrupo } = route.params;
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  // Con caché: si ya se vio, aparece al instante y se actualiza en segundo plano
  const consulta = useRankingGrupo(perfil?.id, grupoId);
  useActualizarAlEnfocar(consulta);
  const ranking = consulta.data?.participantes ?? [];
  const loading = consulta.isPending;
  const error = mensajeError(consulta);

  // Salir pide un segundo toque para confirmar, como "Salir del grupo" en el chat
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);
  const { ocupado: saliendo, error: errorSalida, ejecutar } = useAccion();

  const [editando, setEditando] = useState(false);
  const esCreador = !!consulta.data?.esCreador;
  const pendientes = consulta.data?.solicitudes?.length ?? 0;
  // El nombre propio del ranking; mientras carga, el que llega desde la pantalla anterior
  const titulo = consulta.data?.nombre || nombreGrupo;

  const salir = async () => {
    const salio = await ejecutar(async () => {
      await rankingsService.salir(perfil.id, grupoId);
      navigation.goBack();
    }, { quedaOcupado: true });
    if (!salio) setConfirmandoSalida(false);
  };

  // Solo quien está en el ranking puede salirse
  const botonSalir = !consulta.data?.unido ? null : (
    <BotonConfirmar
      titulo="Salir del ranking"
      tituloConfirmar="Confirmar salida"
      variant="secondary"
      confirmando={confirmandoSalida}
      onPedir={() => setConfirmandoSalida(true)}
      onConfirmar={salir}
      onCancelar={() => setConfirmandoSalida(false)}
      cancelarPrimero
      loading={saliendo}
      tamano="chico"
      style={styles.botonSalir}
    />
  );

  const acciones = (
    <View style={styles.acciones}>
      {esCreador && !confirmandoSalida && (
        <Button
          title={pendientes > 0 ? `Editar ranking (${pendientes})` : 'Editar ranking'}
          onPress={() => setEditando(true)}
          tamano="chico"
          style={styles.botonSalir}
        />
      )}
      {botonSalir}
      <Button title="Volver" icono="volver" variant="back" onPress={() => navigation.goBack()} />
    </View>
  );

  const renderItem = ({ item, index }) => {
    const posicion = item.posicion ?? index + 1;
    const esYo = !!item.id && item.id === perfil?.id;
    const nombre = item.username || item.nombre || 'Jugador';
    return (
      <TouchableOpacity
        style={[styles.row, esYo && styles.rowYo]}
        onPress={() => navigation.navigate('PerfilPublico', { perfilId: item.id })}
        activeOpacity={0.7}
      >
        {MEDALLAS[posicion - 1] ? (
          <View style={styles.medalla}><Icono {...MEDALLAS[posicion - 1]} tamano={32} /></View>
        ) : (
          <Text style={styles.posicion}>#{posicion}</Text>
        )}
        <AvatarUsuario nombre={nombre} foto={item.avatar_url} tamano={36} tamanoInicial={14} style={styles.avatar} />
        <Text style={styles.nombre} numberOfLines={1}>@{nombre}{esYo ? '  (vos)' : ''}</Text>
        <TextoConIcono nombre="llama" tamano={16} acento={COLORES_ICONO.llama} contenedorStyle={styles.rachaFila} style={styles.racha}>{item.racha ?? 0}</TextoConIcono>
        <Text style={styles.xp}>{item.xp ?? 0} XP</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title={titulo ? `Ranking · ${titulo}` : 'Ranking del grupo'} right={acciones} />

        {!!errorSalida && <Text style={styles.errorSalida}>{errorSalida}</Text>}
        <EstadoLista
          cargando={loading}
          error={error}
          onReintentar={() => consulta.refetch()}
          esqueleto={{ cantidad: 6, alto: 54 }}
          vacia={ranking.length === 0}
          vacio={{ texto: 'Nadie aceptó la invitación todavía.' }}
        />
        <FlatList
          data={ranking}
          keyExtractor={(item, index) => String(item.id ?? item.username ?? index)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
          initialNumToRender={12}
          windowSize={5}
        />
      </View>
      {editando && esCreador && (
        <EditarRankingModal
          ranking={consulta.data}
          miId={perfil.id}
          grupoId={grupoId}
          onActualizar={() => consulta.refetch({ cancelRefetch: false })}
          onCerrar={() => setEditando(false)}
          onBorrado={() => {
            setEditando(false);
            navigation.goBack();
          }}
        />
      )}
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, width: '100%' },
  errorSalida: { color: COLORES.rosa, textAlign: 'center', marginBottom: 8 },
  acciones: { flexDirection: 'row', gap: 8 },
  botonSalir: { width: 'auto' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 15, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  rowYo: { borderColor: COLORES.lila, backgroundColor: 'rgba(178,140,255,0.15)' },
  medalla: { width: 44, alignItems: 'center' },
  posicion: { color: '#fff', fontSize: 18, fontWeight: 'bold', width: 44, textAlign: 'center' },
  avatar: { marginHorizontal: 12 },
  nombre: { color: '#fff', fontSize: 15, fontWeight: '600', flex: 1 },
  rachaFila: { width: 60, justifyContent: 'flex-end' },
  racha: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  xp: { color: COLORES.verde, fontSize: 15, fontWeight: 'bold', width: 90, textAlign: 'right' },
});
