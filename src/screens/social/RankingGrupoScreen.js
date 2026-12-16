// Archivo: src/screens/social/RankingGrupoScreen.js
// Ranking de XP entre los miembros de un grupo que aceptaron la invitación.
import { Icono, TextoConIcono, COLORES_ICONO } from '../../components/icono/Icono';
import { useContext, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { ListaSkeleton } from '../../components/ui/Skeleton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Button } from '../../components/ui/Button';
import { EditarRankingModal } from '../../components/ranking/EditarRankingModal';
import { EstadoError } from '../../components/avisos/EstadoError';
import { EstadoVacio } from '../../components/avisos/EstadoVacio';
import { AuthContext } from '../../context/AuthContext';
import { useRankingGrupo, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { useServicioRankings } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';

// Con menos ancho que esto, los botones no dejan lugar para el título: van en una fila debajo
const ANCHO_MINIMO_UNA_FILA = 820;

const MEDALLAS = [
  { nombre: 'medalla1', acento: COLORES_ICONO.oro },
  { nombre: 'medalla2', acento: COLORES_ICONO.plata },
  { nombre: 'medalla3', acento: COLORES_ICONO.bronce },
];

export function RankingGrupoScreen({ route, navigation }) {
  const rankingsService = useServicioRankings();
  const { grupoId, nombre: nombreGrupo } = route.params;
  const margenes = useMargenesSeguros();
  const enDosFilas = useWindowDimensions().width < ANCHO_MINIMO_UNA_FILA;
  const { perfil } = useContext(AuthContext);
  const { mostrarToast } = useAvisos();
  // Con caché: si ya se vio, aparece al instante y se actualiza en segundo plano
  const consulta = useRankingGrupo(perfil?.id, grupoId);
  useActualizarAlEnfocar(consulta);
  const ranking = consulta.data?.participantes ?? [];
  // Sin perfil la consulta no arranca: no se deja el esqueleto para siempre
  const loading = !!perfil?.id && consulta.isPending;
  // "activo: false": en el grupo no hay ranking (nunca se creó o lo borraron), que no es lo mismo que vacío
  const sinRanking = !!consulta.data && !consulta.data.activo;
  const error = mensajeError(consulta);

  // Salir pide un segundo toque para confirmar, como "Salir del grupo" en el chat
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState(null);

  const [editando, setEditando] = useState(false);
  const esCreador = !!consulta.data?.esCreador;
  const pendientes = consulta.data?.solicitudes?.length ?? 0;
  // El nombre propio del ranking; mientras carga, el que llega desde la pantalla anterior
  const titulo = consulta.data?.nombre || nombreGrupo;

  const salir = async () => {
    setSaliendo(true);
    setErrorSalida(null);
    try {
      await rankingsService.salir(perfil.id, grupoId);
      mostrarToast('Saliste del ranking');
      navigation.goBack();
    } catch (e) {
      setErrorSalida(e.message);
      setSaliendo(false);
      setConfirmandoSalida(false);
    }
  };

  // Solo quien está en el ranking puede salirse
  const botonSalir = !consulta.data?.unido ? null : confirmandoSalida ? (
    <View style={styles.confirmacion}>
      <Button title="Cancelar" variant="secondary" onPress={() => setConfirmandoSalida(false)} disabled={saliendo} style={styles.botonSalir} />
      <Button title="Confirmar salida" variant="danger" onPress={salir} loading={saliendo} style={styles.botonSalir} />
    </View>
  ) : (
    <Button title="Salir del ranking" variant="secondary" onPress={() => setConfirmandoSalida(true)} style={styles.botonSalir} />
  );

  const acciones = (
    <View style={styles.acciones}>
      {esCreador && !confirmandoSalida && (
        <Button
          title={pendientes > 0 ? `Editar ranking (${pendientes})` : 'Editar ranking'}
          onPress={() => setEditando(true)}
          style={styles.botonSalir}
        />
      )}
      {botonSalir}
    </View>
  );
  const volver = <Button title="Volver" icono="volver" variant="back" onPress={() => navigation.goBack()} />;

  const renderItem = ({ item, index }) => {
    const posicion = item.posicion ?? index + 1;
    const esYo = (item.id && item.id === perfil?.id) || item.username === perfil?.username;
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
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarInicial]}>
            <Text style={styles.inicial}>{nombre.charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.nombre} numberOfLines={1}>@{nombre}{esYo ? '  (vos)' : ''}</Text>
        <TextoConIcono nombre="llama" tamano={16} acento={COLORES_ICONO.llama} contenedorStyle={styles.rachaFila} style={styles.racha}>{item.racha ?? 0}</TextoConIcono>
        <Text style={styles.xp}>{item.xp ?? 0} XP</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title={titulo ? `Ranking · ${titulo}` : 'Ranking del grupo'} right={enDosFilas ? volver : <View style={styles.acciones}>{acciones}{volver}</View>} />
        {enDosFilas && (esCreador || !!botonSalir) && <View style={styles.accionesAbajo}>{acciones}</View>}

        <EstadoError mensaje={error} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />
        {!!errorSalida && <Text style={styles.errorSalida}>{errorSalida}</Text>}
        {!loading && !error && ranking.length === 0 && (
          <EstadoVacio
            mensaje={sinRanking
              ? 'Este grupo no tiene ranking. Para armar uno, invitá al grupo desde su chat.'
              : 'Nadie aceptó la invitación todavía.'}
          />
        )}

        {loading && <ListaSkeleton cantidad={6} alto={54} />}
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
          onCerrar={() => setEditando(false)}
          onBorrado={() => {
            setEditando(false);
            mostrarToast('Borraste el ranking');
            navigation.goBack();
          }}
        />
      )}
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, width: '100%' },
  errorSalida: { color: '#ffb3bd', textAlign: 'center', marginBottom: 8 },
  acciones: { flexDirection: 'row', gap: 8 },
  accionesAbajo: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: -6, marginBottom: 12 },
  confirmacion: { flexDirection: 'row', gap: 8 },
  botonSalir: { width: 'auto', minHeight: 40, paddingVertical: 6, marginVertical: 0 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 15, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  rowYo: { borderColor: '#b28cff', backgroundColor: 'rgba(178,140,255,0.15)' },
  medalla: { width: 44, alignItems: 'center' },
  posicion: { color: '#fff', fontSize: 18, fontWeight: 'bold', width: 44, textAlign: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, marginHorizontal: 12, borderWidth: 1, borderColor: '#b28cff' },
  avatarInicial: { backgroundColor: '#b28cff', justifyContent: 'center', alignItems: 'center' },
  inicial: { color: '#fff', fontWeight: 'bold' },
  nombre: { color: '#fff', fontSize: 15, fontWeight: '600', flex: 1 },
  rachaFila: { width: 60, justifyContent: 'flex-end' },
  racha: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  xp: { color: '#a3fba3', fontSize: 15, fontWeight: 'bold', width: 90, textAlign: 'right' },
});
