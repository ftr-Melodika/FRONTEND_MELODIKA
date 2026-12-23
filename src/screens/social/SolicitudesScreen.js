// Archivo: src/screens/social/SolicitudesScreen.js
// Portal social: aceptar o rechazar solicitudes, ver las enviadas y la lista de amigos.
import { useCallback, useContext, useState } from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { EstadoLista } from '../../components/ui/estados/EstadoLista';
import { Pestanas } from '../../components/ui/Pestanas';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { AuthContext } from '../../context/AuthContext';
import { useSolicitudes, useAmigos, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { useServicioAmistades } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { useAccion } from '../../hooks/ui/useAccion';
import { Text } from '../../components/ui/Texto';

const VACIO = {
  recibidas: 'No tenés solicitudes pendientes.',
  enviadas: 'No enviaste solicitudes. Usá "Agregar amigo" o buscá músicos en tus grupos.',
  amigos: 'Todavía no tenés amigos. Usá "Agregar amigo" o buscá músicos en tus grupos.',
};

const PESTANAS = [
  { id: 'recibidas', titulo: 'Recibidas' },
  { id: 'enviadas', titulo: 'Enviadas' },
  { id: 'amigos', titulo: 'Amigos' },
];

const SIN_PERFIL = 'Elegí un perfil para ver tus solicitudes y amigos.';
const TOAST_ACCION = { aceptar: 'Solicitud aceptada', rechazar: 'Solicitud rechazada', cancelar: 'Solicitud cancelada' };

export function SolicitudesScreen({ navigation }) {
  const amistadesService = useServicioAmistades();
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  const miId = perfil?.id;
  const { mostrarToast } = useAvisos();

  const [pestana, setPestana] = useState('recibidas');
  // Con caché: si ya se vieron, aparecen al instante y se actualizan en segundo plano.
  // Al aceptar, rechazar o cancelar, el servicio vence la caché y las listas se piden de nuevo solas.
  const consultaSolicitudes = useSolicitudes(miId);
  const consultaAmigos = useAmigos(miId);
  useActualizarAlEnfocar(consultaSolicitudes);
  useActualizarAlEnfocar(consultaAmigos);
  const listas = {
    recibidas: consultaSolicitudes.data?.recibidas ?? [],
    enviadas: consultaSolicitudes.data?.enviadas ?? [],
    amigos: consultaAmigos.data ?? [],
  };
  const consultas = { recibidas: consultaSolicitudes, enviadas: consultaSolicitudes, amigos: consultaAmigos };
  const consulta = consultas[pestana];
  const loading = !!miId && consulta.isPending; // Sin perfil las consultas no arrancan
  const errorCarga = mensajeError(consulta);
  const avisarError = useCallback((mensaje) => { if (mensaje) mostrarToast(mensaje, 'error'); }, [mostrarToast]);
  const { enCurso: procesandoId, ejecutar } = useAccion(avisarError);

  const hacer = (amistadId, accion, textoExito) => ejecutar(async () => {
    await accion();
    mostrarToast(textoExito);
    // Los botones siguen ocupados hasta que llegan las listas nuevas
    await Promise.all([consultaSolicitudes, consultaAmigos].map((c) => c.refetch({ cancelRefetch: false })));
  }, { clave: amistadId });

  const responder = (amistadId, accion) =>
    hacer(amistadId, () => amistadesService.responderSolicitud(miId, amistadId, accion), TOAST_ACCION[accion]);
  const cancelar = (amistadId) =>
    hacer(amistadId, () => amistadesService.eliminarAmistad(miId, amistadId), TOAST_ACCION.cancelar);

  const renderItem = ({ item }) => {
    const ocupado = procesandoId === item.amistadId;
    return (
      <View style={styles.fila}>
        <TouchableOpacity
          style={styles.usuario}
          onPress={() => navigation.navigate('PerfilPublico', { perfilId: item.perfil.id })}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Ver el perfil de ${item.perfil.nombre}, @${item.perfil.username}`}
        >
          <AvatarUsuario nombre={item.perfil.nombre} foto={item.perfil.avatarUrl} />
          <View style={styles.textos}>
            <Text style={styles.nombre} numberOfLines={1}>{item.perfil.nombre}</Text>
            <Text style={styles.username} numberOfLines={1}>@{item.perfil.username}</Text>
          </View>
        </TouchableOpacity>

        {pestana === 'recibidas' && (
          <View style={styles.botones}>
            <Button title="Aceptar" onPress={() => responder(item.amistadId, 'aceptar')} loading={ocupado} disabled={!!procesandoId} style={styles.boton} />
            <Button title="Rechazar" variant="danger" onPress={() => responder(item.amistadId, 'rechazar')} disabled={!!procesandoId} style={styles.boton} />
          </View>
        )}
        {pestana === 'enviadas' && (
          <Button title="Cancelar" variant="secondary" onPress={() => cancelar(item.amistadId)} loading={ocupado} disabled={!!procesandoId} style={styles.boton} />
        )}
      </View>
    );
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader
          title="Solicitudes y amigos"
          right={<Button title="Agregar amigo" onPress={() => navigation.navigate('AgregarAmigo')} tamano="chico" style={styles.botonAgregar} />}
        />

        <Pestanas
          // Sin datos (cargando o con error) no se muestra una cantidad: un 0 sería falso
          opciones={PESTANAS.map(({ id, titulo }) => ({ id, titulo: `${titulo}${consultas[id].data ? ` (${listas[id].length})` : ''}` }))}
          activa={pestana}
          onElegir={setPestana}
        />

        <EstadoLista
          cargando={loading}
          error={errorCarga}
          onReintentar={() => consulta.refetch()}
          reintentando={consulta.isFetching}
          esqueleto={{ cantidad: 4, alto: 60 }}
          vacia={listas[pestana].length === 0}
          vacio={{ texto: miId ? VACIO[pestana] : SIN_PERFIL }}
        />
        <FlatList
          data={listas[pestana]}
          keyExtractor={(item) => String(item.amistadId)}
          renderItem={renderItem}
          contentContainerStyle={styles.lista}
        />
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  lista: { paddingBottom: 20 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 6, paddingHorizontal: 14, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  usuario: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 0 },
  textos: { flex: 1, minWidth: 0 },
  nombre: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  username: { color: 'rgba(255,255,255,0.65)', fontSize: 13 },
  botones: { flexDirection: 'row', gap: 8 },
  botonAgregar: { width: 160 },
  boton: { width: 120, minHeight: 42, paddingVertical: 8, marginVertical: 4 },
});
