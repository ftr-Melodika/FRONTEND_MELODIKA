// Archivo: src/screens/social/GrupoChatScreen.js
// Chat de un grupo. Los mensajes nuevos se consultan cada 5 segundos mientras la pantalla está visible.
// A la derecha, dos pestañas: los miembros y el ranking del grupo.
// Solo se llega a los grupos propios: si te sacan con el chat abierto, se avisa y se vuelve a la lista.
import { useCallback, useContext, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useAlturaTeclado } from '../../hooks/ui/useAlturaTeclado';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { BotonVolver } from '../../components/menu/BotonVolver';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { LoadingModal } from '../../components/ui/estados/LoadingModal';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { permisosEnGrupo } from '../../utils/social/grupos';
import { CajaMensaje } from '../../components/grupos/CajaMensaje';
import { ListaMensajes } from '../../components/grupos/ListaMensajes';
import { PanelGrupo } from '../../components/grupos/PanelGrupo';
import { AdministrarGrupoModal } from '../../components/grupos/administrar/AdministrarGrupoModal';
import { DenunciarBloquearModal } from '../../components/moderacion/DenunciarBloquearModal';
import { AuthContext } from '../../context/AuthContext';
import { useServicioGrupos } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { useChatGrupo } from '../../hooks/social/useChatGrupo';
import { useAccion } from '../../hooks/ui/useAccion';
import { useRankingDelChat, useAccionesRanking } from '../../hooks/social/useRankingDelChat';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';

export function GrupoChatScreen({ route, navigation }) {
  const gruposService = useServicioGrupos();
  const margenes = useMargenesSeguros();
  const alturaTeclado = useAlturaTeclado();
  const { perfil } = useContext(AuthContext);
  const miId = perfil?.id;
  const { mostrarToast } = useAvisos();
  const { grupoId, nombre: nombreInicial } = route.params;

  // null: cerrada. 'inicio' o 'agregar' (directo al selector de amigos)
  const [administrando, setAdministrando] = useState(null);
  // Denunciar o bloquear: { perfil, mensaje } (mensaje es null si se abrió desde un miembro)
  const [moderando, setModerando] = useState(null);
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);

  const { ranking, errorRanking, recargarRanking } = useRankingDelChat(miId, grupoId);
  const chat = useChatGrupo(miId, grupoId, { pausarDetalle: !!administrando, onInvitacionNueva: recargarRanking });
  const { grupo, loading, error, expulsado, setErrorAccion } = chat;
  const { accionRanking, invitarARanking, aceptarRanking } = useAccionesRanking(miId, grupoId, {
    recargarRanking,
    ponerseAlDia: chat.ponerseAlDia,
    onError: setErrorAccion,
  });
  // El error de salir se muestra donde los demás errores del chat
  const { ocupado: saliendo, ejecutar } = useAccion(setErrorAccion);

  // Estables: así no se redibujan los mensajes que no cambiaron
  const abrirPerfil = useCallback((perfilId) => navigation.navigate('PerfilPublico', { perfilId }), [navigation]);
  const moderarMensaje = useCallback((mensaje) => setModerando({ perfil: mensaje.remitente, mensaje }), []);
  const nombreGrupo = grupo?.nombre || nombreInicial;
  const verRanking = useCallback(
    () => navigation.navigate('RankingGrupo', { grupoId, nombre: nombreGrupo }),
    [navigation, grupoId, nombreGrupo],
  );

  const salir = async () => {
    const salio = await ejecutar(async () => {
      await gruposService.salir(miId, grupoId);
      mostrarToast('Saliste del grupo');
      navigation.goBack();
    }, { quedaOcupado: true });
    if (!salio) setConfirmandoSalida(false);
  };

  const volver = <BotonVolver onPress={() => navigation.goBack()} />;

  return (
    <Background>
      {/* Con la app de borde a borde el teclado no achica la pantalla: se deja ese espacio abajo */}
      <View style={[styles.flex, { paddingBottom: alturaTeclado }]}>
        <View style={[styles.container, margenes]}>
          <ScreenHeader
            title={nombreGrupo || 'Grupo'}
            right={volver}
            conVolver={false}
            imagen={grupo ? <AvatarUsuario nombre={grupo.nombre} foto={grupo.fotoUrl} tamano={40} /> : null}
          />

          {!!error && !expulsado && (
            <EstadoError mensaje={error} onReintentar={chat.reintentar} style={grupo ? styles.errorSobreChat : undefined} />
          )}

          {expulsado && (
            <View style={styles.expulsado}>
              <Text style={styles.expulsadoTexto}>Ya no sos parte de este grupo.</Text>
              <Button title="Volver a mis grupos" onPress={() => navigation.popTo('Grupos')} style={styles.botonExpulsado} />
            </View>
          )}

          {!!grupo && !expulsado && (
            <View style={styles.fila}>
              <View style={styles.flex}>
                {!!chat.avisoConsulta && <Text style={styles.aviso}>{chat.avisoConsulta}</Text>}

                <ListaMensajes
                  mensajes={chat.mensajes}
                  cargando={loading}
                  hayMasAnteriores={chat.hayMasAnteriores}
                  cargandoAnteriores={chat.cargandoAnteriores}
                  onCargarAnteriores={chat.cargarAnteriores}
                  ranking={ranking}
                  accionRanking={accionRanking}
                  onVerRanking={verRanking}
                  onAceptarRanking={aceptarRanking}
                  onAbrirPerfil={abrirPerfil}
                  onModerar={moderarMensaje}
                />

                {!!chat.errorAccion && <Text style={styles.error}>{chat.errorAccion}</Text>}

                <CajaMensaje puedeEnviar={permisosEnGrupo(grupo).enviar} onEnviar={chat.enviar} />
              </View>

              <PanelGrupo
                onAdministrar={() => setAdministrando('inicio')}
                onAgregarAmigos={() => setAdministrando('agregar')}
                onModerar={(miembro) => setModerando({ perfil: miembro, mensaje: null })}
                grupo={grupo}
                miId={miId}
                ranking={ranking}
                errorRanking={errorRanking}
                accionRanking={accionRanking}
                confirmandoSalida={confirmandoSalida}
                saliendo={saliendo}
                onAbrirPerfil={abrirPerfil}
                onReintentarRanking={recargarRanking}
                onVerRanking={verRanking}
                onAceptarRanking={aceptarRanking}
                onInvitarRanking={invitarARanking}
                onPedirSalir={() => setConfirmandoSalida(true)}
                onCancelarSalir={() => setConfirmandoSalida(false)}
                onConfirmarSalir={salir}
              />
            </View>
          )}
        </View>
      </View>
      <LoadingModal visible={loading} text="Abriendo el grupo..." />
      {moderando && !expulsado ? (
        <DenunciarBloquearModal
          miId={miId}
          grupoId={grupoId}
          perfil={moderando.perfil}
          mensaje={moderando.mensaje}
          bloqueado={!!grupo?.miembros?.some((m) => m.id === moderando.perfil.id && m.bloqueado)}
          onCerrar={() => setModerando(null)}
          onBloqueado={chat.alBloquear}
          onDesbloqueado={chat.recargar}
        />
      ) : null}
      {administrando && !expulsado && permisosEnGrupo(grupo).algo ? (
        <AdministrarGrupoModal grupo={grupo} grupoId={grupoId} miId={miId} abrirAgregando={administrando === 'agregar'} onCambio={chat.setGrupo} onCerrar={() => setAdministrando(null)} />
      ) : null}
    </Background>
  );
}

const styles = StyleSheet.create({
  expulsado: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  expulsadoTexto: { color: '#fff', fontSize: 16, textAlign: 'center' },
  botonExpulsado: { width: 240 },
  flex: { flex: 1 },
  container: { flex: 1, padding: 20 },
  fila: { flex: 1, flexDirection: 'row', gap: 14 },
  errorSobreChat: { paddingVertical: 0, marginBottom: 6 },
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginVertical: 6 },
  aviso: { color: 'rgba(255,255,255,0.7)', fontSize: 12, textAlign: 'center', marginBottom: 4 },
});
