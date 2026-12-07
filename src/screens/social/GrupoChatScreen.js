// Archivo: src/screens/social/GrupoChatScreen.js
// Chat de un grupo. Los mensajes nuevos se consultan cada 5 segundos mientras la pantalla está visible.
// A la derecha, dos pestañas: los miembros y el ranking del grupo.
// Solo se llega a los grupos propios: si te sacan con el chat abierto, se avisa y se vuelve a la lista.
import { useCallback, useContext, useRef, useState } from 'react';
import { View, Text, FlatList, TextInput, StyleSheet, Keyboard, Platform } from 'react-native';
import { useAlturaTeclado } from '../../hooks/ui/useAlturaTeclado';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { LoadingModal } from '../../components/ui/LoadingModal';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { permisosEnGrupo } from '../../utils/social/grupos';
import { MensajeChat } from '../../components/grupos/MensajeChat';
import { PanelGrupo } from '../../components/grupos/PanelGrupo';
import { AdministrarGrupoModal } from '../../components/grupos/administrar/AdministrarGrupoModal';
import { DenunciarBloquearModal } from '../../components/moderacion/DenunciarBloquearModal';
import { AuthContext } from '../../context/AuthContext';
import { useServicioGrupos, useServicioRankings } from '../../hooks/useServicios';
import { SIN_RANKING, esExpulsion } from '../../utils/social/mensajesChat';
import { invalidar } from '../../api/queryClient';
import { useGrupoAlDia } from '../../hooks/social/useGrupoAlDia';
import { useMensajesGrupo } from '../../hooks/social/useMensajesGrupo';

const MAXIMO_CARACTERES = 1000;

export function GrupoChatScreen({ route, navigation }) {
  const gruposService = useServicioGrupos();
  const rankingsService = useServicioRankings();
  const insets = useSafeAreaInsets();
  const alturaTeclado = useAlturaTeclado();
  const { perfil } = useContext(AuthContext);
  const miId = perfil?.id;
  const { grupoId, nombre: nombreInicial } = route.params;

  const [grupo, setGrupo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [expulsado, setExpulsado] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  // null: cerrada. 'inicio' o 'agregar' (directo al selector de amigos)
  const [administrando, setAdministrando] = useState(null);
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);
  const [ranking, setRanking] = useState(SIN_RANKING);
  const [accionRanking, setAccionRanking] = useState(false);
  // Denunciar o bloquear: { perfil, mensaje } (mensaje es null si se abrió desde un miembro)
  const [moderando, setModerando] = useState(null);

  // Si el ranking falla no tiramos abajo el chat: simplemente no se muestran las acciones de ranking
  const cargarRanking = useCallback(async () => {
    try {
      setRanking(await rankingsService.deGrupo(miId, grupoId));
    } catch (e) {
      setRanking(SIN_RANKING);
    }
  }, [miId, grupoId]);

  // La lista de grupos guardada todavía lo incluye: se vuelve a pedir
  const marcarExpulsado = useCallback(() => {
    setExpulsado(true);
    setAdministrando(null);
    setModerando(null);
    invalidar('misGrupos');
  }, []);

  // Los mensajes nuevos se consultan recién con el grupo cargado, y nunca si ya no sos miembro
  const consultando = !!grupo && !expulsado;
  const {
    mensajes, hayMasAnteriores, cargandoAnteriores, sinConexion,
    pedirUltimos, reemplazar, quitarDe, traerNuevos, cargarAnteriores, enviarMensaje,
  } = useMensajesGrupo({
    miId,
    grupoId,
    activo: consultando,
    onExpulsion: marcarExpulsado,
    // Si alguien invitó al ranking mientras el chat está abierto, el ranking guardado quedó viejo:
    // sin esto la invitación nueva diría "Este ranking ya no existe" y no se podría aceptar
    onInvitacionRanking: cargarRanking,
  });

  // Cada vez que el chat vuelve a la vista se reemplaza todo por lo último del servidor
  useFocusEffect(
    useCallback(() => {
      let cancelado = false;
      (async () => {
        setError(null);
        try {
          const detalle = await gruposService.obtener(miId, grupoId);
          const pagina = await pedirUltimos();
          if (cancelado) return;
          setGrupo(detalle);
          reemplazar(pagina);
          cargarRanking();
        } catch (e) {
          if (cancelado) return;
          if (esExpulsion(e)) marcarExpulsado();
          else setError(e.message);
        } finally {
          if (!cancelado) setLoading(false);
        }
      })();
      return () => { cancelado = true; };
    }, [miId, grupoId, pedirUltimos, reemplazar, cargarRanking, marcarExpulsado])
  );

  const refrescarGrupo = useGrupoAlDia({
    activo: consultando,
    pausado: !!administrando,
    pedir: () => gruposService.obtener(miId, grupoId),
    onDetalle: setGrupo,
    // Un corte de conexión ya lo avisa la consulta de mensajes
    onError: (e) => { if (esExpulsion(e)) marcarExpulsado(); },
  });

  // Después de bloquear o desbloquear, el chat y los miembros se piden de nuevo
  const recargarChat = async () => {
    try {
      reemplazar(await pedirUltimos());
      await refrescarGrupo();
    } catch (e) {
      setErrorEnvio(e.message);
    }
  };

  const alBloquear = (perfilId) => {
    quitarDe(perfilId);
    recargarChat();
  };

  const verAnteriores = async () => {
    try {
      await cargarAnteriores();
    } catch (e) {
      setErrorEnvio(e.message);
    }
  };

  const enviar = async () => {
    const contenido = texto.trim();
    if (!contenido || enviando) return;
    setEnviando(true);
    setErrorEnvio(null);
    try {
      await enviarMensaje(contenido);
      setTexto('');
    } catch (e) {
      // El texto queda en la caja para poder reintentar sin volver a escribirlo
      setErrorEnvio(e.message);
      // Puede que un admin haya cerrado el chat para el resto
      if (e.status === 403) refrescarGrupo();
    } finally {
      setEnviando(false);
    }
  };

  // Crea el ranking y manda la invitación al grupo; quien invita queda adentro
  const accionDeRanking = async (accion) => {
    setAccionRanking(true);
    setErrorEnvio(null);
    try {
      await accion();
    } catch (e) {
      setErrorEnvio(e.message);
    } finally {
      setAccionRanking(false);
    }
  };

  const invitarARanking = () => accionDeRanking(async () => {
    await rankingsService.invitar(miId, grupoId);
    await cargarRanking();
    // La invitación llega como mensaje del chat: la pedimos ya, sin esperar a la consulta periódica
    await traerNuevos();
  });

  const aceptarRanking = () => accionDeRanking(async () => {
    await rankingsService.aceptar(miId, grupoId);
    await cargarRanking();
  });

  const verRanking = () => navigation.navigate('RankingGrupo', { grupoId, nombre: grupo?.nombre || nombreInicial });

  const salir = async () => {
    setSaliendo(true);
    setErrorEnvio(null);
    try {
      await gruposService.salir(miId, grupoId);
      navigation.goBack();
    } catch (e) {
      setErrorEnvio(e.message);
      setSaliendo(false);
      setConfirmandoSalida(false);
    }
  };

  // La lista está invertida para arrancar abajo de todo, como cualquier chat
  const invertidos = [...mensajes].reverse();

  const abrirPerfil = (perfilId) => navigation.navigate('PerfilPublico', { perfilId });

  const renderMensaje = ({ item }) => (
    <MensajeChat
      mensaje={item}
      ranking={ranking}
      accionRanking={accionRanking}
      onVerRanking={verRanking}
      onAceptarRanking={aceptarRanking}
      onAbrirPerfil={abrirPerfil}
      onModerar={(mensaje) => setModerando({ perfil: mensaje.remitente, mensaje })}
    />
  );

  const volver = <Button title="Volver" icono="volver" variant="back" onPress={() => navigation.goBack()} />;

  return (
    <Background>
      {/* Con la app de borde a borde el teclado no achica la pantalla: se deja ese espacio abajo */}
      <View style={[styles.flex, { paddingBottom: alturaTeclado }]}>
        <View style={[styles.container, { paddingLeft: Math.max(insets.left, 20), paddingRight: Math.max(insets.right, 20) }]}>
          <ScreenHeader
            title={grupo?.nombre || nombreInicial || 'Grupo'}
            right={volver}
            imagen={grupo ? <AvatarUsuario key={grupo.fotoUrl} nombre={grupo.nombre} foto={grupo.fotoUrl} tamano={40} /> : null}
          />

          {!!error && <Text style={styles.error}>{error}</Text>}

          {expulsado && (
            <View style={styles.expulsado}>
              <Text style={styles.expulsadoTexto}>Ya no sos parte de este grupo.</Text>
              <Button title="Volver a mis grupos" onPress={() => navigation.popTo('Grupos')} style={styles.botonExpulsado} />
            </View>
          )}

          {!!grupo && !expulsado && (
            <View style={styles.fila}>
              <View style={styles.columnaChat}>
                {sinConexion && <Text style={styles.aviso}>Sin conexión: reintentando...</Text>}

                <FlatList
                  style={styles.flex}
                  data={invertidos}
                  inverted
                  keyExtractor={(m) => String(m.id)}
                  renderItem={renderMensaje}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.mensajes}
                  ListEmptyComponent={
                    !loading ? <Text style={styles.vacio}>Todavía no hay mensajes. ¡Saludá al grupo!</Text> : null
                  }
                  ListFooterComponent={
                    hayMasAnteriores ? (
                      <Button title="Ver mensajes anteriores" variant="link" onPress={verAnteriores} disabled={cargandoAnteriores} style={styles.anteriores} />
                    ) : null
                  }
                />

                {!!errorEnvio && <Text style={styles.error}>{errorEnvio}</Text>}

                {permisosEnGrupo(grupo).enviar ? (
                  <View style={styles.redactor}>
                    <TextInput
                      style={styles.entrada}
                      placeholder="Escribí un mensaje..."
                      placeholderTextColor="rgba(255, 255, 255, 0.7)"
                      value={texto}
                      onChangeText={setTexto}
                      maxLength={MAXIMO_CARACTERES}
                      multiline
                    />
                    {/* En iPhone el campo de varios renglones no tiene tecla para cerrar el teclado */}
                    {Platform.OS === 'ios' && alturaTeclado > 0 ? (
                      <Button title="Listo" variant="link" onPress={Keyboard.dismiss} style={styles.botonListo} />
                    ) : null}
                    <Button title="Enviar" onPress={enviar} loading={enviando} disabled={!texto.trim()} style={styles.botonEnviar} />
                  </View>
                ) : (
                  <Text style={styles.soloAdmins}>En este grupo solo los admins pueden enviar mensajes.</Text>
                )}
              </View>

              <PanelGrupo
                onAdministrar={() => setAdministrando('inicio')}
                onAgregarAmigos={() => setAdministrando('agregar')}
                grupo={grupo}
                miId={miId}
                ranking={ranking}
                accionRanking={accionRanking}
                confirmandoSalida={confirmandoSalida}
                saliendo={saliendo}
                onAbrirPerfil={abrirPerfil}
                onModerar={(miembro) => setModerando({ perfil: miembro, mensaje: null })}
                onVerRanking={verRanking}
                onAceptarRanking={aceptarRanking}
                onInvitarRanking={invitarARanking}
                onPedirSalir={() => setConfirmandoSalida(true)}
                onConfirmarSalir={salir}
              />
            </View>
          )}
        </View>
      </View>
      <LoadingModal visible={loading} text="Abriendo el grupo..." />
      {moderando ? (
        <DenunciarBloquearModal
          miId={miId}
          grupoId={grupoId}
          perfil={moderando.perfil}
          mensaje={moderando.mensaje}
          bloqueado={!!grupo?.miembros?.some((m) => m.id === moderando.perfil.id && m.bloqueado)}
          onCerrar={() => setModerando(null)}
          onBloqueado={alBloquear}
          onDesbloqueado={recargarChat}
        />
      ) : null}
      {administrando && permisosEnGrupo(grupo).algo ? (
        <AdministrarGrupoModal grupo={grupo} grupoId={grupoId} miId={miId} abrirAgregando={administrando === 'agregar'} onCambio={setGrupo} onCerrar={() => setAdministrando(null)} />
      ) : null}
    </Background>
  );
}

const styles = StyleSheet.create({
  expulsado: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  expulsadoTexto: { color: '#fff', fontSize: 16, textAlign: 'center' },
  botonExpulsado: { width: 240 },
  soloAdmins: { color: 'rgba(255,255,255,0.75)', fontSize: 13, textAlign: 'center', paddingVertical: 12 },
  flex: { flex: 1 },
  container: { flex: 1, padding: 20 },
  fila: { flex: 1, flexDirection: 'row', gap: 14 },
  columnaChat: { flex: 1 },
  mensajes: { flexGrow: 1, paddingVertical: 6 },
  anteriores: { alignSelf: 'center', marginVertical: 8 },
  redactor: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 6 },
  entrada: { flex: 1, minHeight: 44, maxHeight: 100, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: '#fff', fontSize: 15 },
  botonListo: { width: 'auto', minHeight: 40, marginVertical: 0 },
  botonEnviar: { width: 100, minHeight: 44, paddingVertical: 8, marginVertical: 0 },
  error: { color: '#ffb3bd', fontSize: 14, textAlign: 'center', marginVertical: 6 },
  aviso: { color: 'rgba(255,255,255,0.7)', fontSize: 12, textAlign: 'center', marginBottom: 4 },
  vacio: { color: 'rgba(255,255,255,0.8)', fontSize: 15, textAlign: 'center', marginTop: 20 },
});
