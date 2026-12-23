// Archivo: src/screens/social/PerfilPublicoScreen.js
// Perfil de otro usuario. Qué se puede ver lo decide el backend: si el perfil es privado
// y no son amigos, las estadísticas directamente no llegan.
import { Icono, TextoConIcono, COLORES_ICONO } from '../../components/icono/Icono';
import { useContext, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { BotonVolver } from '../../components/menu/BotonVolver';
import { BotonConfirmar } from '../../components/ui/BotonConfirmar';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { LoadingModal } from '../../components/ui/estados/LoadingModal';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { AvatarUsuario } from '../../components/ui/AvatarUsuario';
import { DenunciarBloquearModal } from '../../components/moderacion/DenunciarBloquearModal';
import { AuthContext } from '../../context/AuthContext';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useServicioAmistades } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { useAccion } from '../../hooks/ui/useAccion';
import { usePerfilSocial, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';

const ERROR_RECARGA = 'No pudimos actualizar el perfil.';

function Estadistica({ icono, acento, etiqueta, valor }) {
  return (
    <View style={styles.statCard}>
      <Icono nombre={icono} tamano={28} acento={acento} />
      <Text style={styles.statValor}>{valor}</Text>
      <Text style={styles.statEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

export function PerfilPublicoScreen({ route, navigation }) {
  const amistadesService = useServicioAmistades();
  const margenes = useMargenesSeguros();
  const { perfil: miPerfil } = useContext(AuthContext);
  const otroId = route.params?.perfilId;
  const { mostrarToast } = useAvisos();

  const { ocupado: procesando, error: errorAccion, ejecutar } = useAccion();
  const [confirmando, setConfirmando] = useState(false);
  const [moderando, setModerando] = useState(false);

  const miId = miPerfil?.id;

  // Con caché: si ya se vio, aparece al instante y se actualiza al entrar
  const consulta = usePerfilSocial(miId, otroId);
  useActualizarAlEnfocar(consulta);
  // 404: no existe o esa persona te bloqueó (no se dice cuál). Lo que había guardado ya no se muestra.
  const noDisponible = consulta.error?.status === 404;
  const datos = noDisponible ? null : consulta.data ?? null;
  const error = noDisponible ? 'Este perfil no está disponible.' : mensajeError(consulta);

  // La acción salió bien pero no se pudo volver a pedir: se avisa aparte y no se muestran los botones viejos
  const [fallaRecarga, setFallaRecarga] = useState(false);
  const recargar = async () => {
    const { isError } = await consulta.refetch({ cancelRefetch: false });
    setFallaRecarga(isError);
  };

  // Primero la acción y después, aparte, la recarga: si solo falla la recarga, la acción igual se hizo
  const hacer = async (accion, textoExito) => {
    setConfirmando(false);
    if (!(await ejecutar(accion))) return;
    mostrarToast(textoExito);
    await recargar();
  };

  const amistadId = datos?.relacion?.amistadId;
  const agregarAmigo = () => hacer(() => amistadesService.enviarSolicitud(miId, otroId), 'Solicitud enviada');
  const responder = (accion) => hacer(
    () => amistadesService.responderSolicitud(miId, amistadId, accion),
    accion === 'aceptar' ? 'Solicitud aceptada' : 'Solicitud rechazada',
  );
  const quitar = () => hacer(
    () => amistadesService.eliminarAmistad(miId, amistadId),
    datos?.relacion?.estado === 'amigos' ? 'Ya no son amigos' : 'Solicitud cancelada',
  );

  const renderAcciones = () => {
    if (datos.esPropio) {
      return <Button title="Editar mi perfil" variant="secondary" onPress={() => navigation.navigate('EditUser', { perfilAEditar: miPerfil })} />;
    }
    if (datos.bloqueado) return <Text style={styles.bloqueado}>Bloqueaste a esta persona.</Text>;
    switch (datos.relacion?.estado) {
      case 'amigos':
        return (
          <>
            <TextoConIcono nombre="union" tamano={18} centrado style={styles.estado}>Son amigos</TextoConIcono>
            <BotonConfirmar
              titulo="Eliminar amigo"
              tituloConfirmar="Confirmar: eliminar amigo"
              variant="secondary"
              confirmando={confirmando}
              onPedir={() => setConfirmando(true)}
              onConfirmar={quitar}
              disabled={procesando}
            />
          </>
        );
      case 'enviada':
        return (
          <>
            <TextoConIcono nombre="reloj" tamano={18} centrado style={styles.estado}>Solicitud enviada</TextoConIcono>
            <Button title="Cancelar solicitud" variant="secondary" onPress={quitar} loading={procesando} />
          </>
        );
      case 'recibida':
        return (
          <>
            <TextoConIcono nombre="saludo" tamano={18} acento={COLORES_ICONO.rayo} centrado style={styles.estado}>Te envió una solicitud</TextoConIcono>
            <Button title="Aceptar" onPress={() => responder('aceptar')} loading={procesando} />
            <Button title="Rechazar" variant="danger" onPress={() => responder('rechazar')} disabled={procesando} />
          </>
        );
      default:
        return <Button title="Agregar amigo" onPress={agregarAmigo} loading={procesando} />;
    }
  };

  const stats = datos?.puedeVerEstadisticas ? datos.estadisticas : null;

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader
          title={datos ? `@${datos.username}` : 'Perfil'}
          conVolver={false}
          right={<BotonVolver onPress={() => navigation.goBack()} />}
        />

        {!!error && <EstadoError mensaje={error} onReintentar={noDisponible ? undefined : () => consulta.refetch()} reintentando={consulta.isFetching} />}

        {!!datos && (
          <View style={styles.fila}>
            <ScrollView style={styles.columnaPerfil} contentContainerStyle={styles.perfilContenido}>
              <AvatarUsuario nombre={datos.nombre} foto={datos.avatarUrl} tamano={84} />
              <Text style={styles.nombre}>{datos.nombre}</Text>
              {!!datos.pais && <TextoConIcono nombre="pin" tamano={15} acento={COLORES_ICONO.rojo} centrado style={styles.detalle}>{datos.pais}</TextoConIcono>}
              <TextoConIcono nombre={datos.esPublico ? 'globo' : 'candado'} tamano={15} centrado style={styles.detalle}>
                {datos.esPublico ? 'Perfil público' : 'Perfil privado'}  •  {datos.totalAmigos ?? 0} {datos.totalAmigos === 1 ? 'amigo' : 'amigos'}
              </TextoConIcono>
              <View style={styles.acciones}>
                {/* Con datos viejos no se muestran los botones: se podría mandar dos veces lo mismo */}
                {fallaRecarga ? <EstadoError mensaje={ERROR_RECARGA} onReintentar={recargar} reintentando={consulta.isFetching} /> : renderAcciones()}
                {!datos.esPropio && (
                  <Button title={datos.bloqueado ? 'Desbloquear o denunciar' : 'Denunciar o bloquear'} variant="link" onPress={() => setModerando(true)} />
                )}
              </View>
              {!!errorAccion && <Text style={styles.error}>{errorAccion}</Text>}
            </ScrollView>

            <ScrollView style={styles.columnaStats} contentContainerStyle={styles.statsContenido}>
              {stats ? (
                <>
                  <View style={styles.statsFila}>
                    <Estadistica icono="rayo" acento={COLORES_ICONO.rayo} etiqueta="XP total" valor={stats.xp ?? 0} />
                    <Estadistica icono="llama" acento={COLORES_ICONO.llama} etiqueta="Racha (días)" valor={stats.racha ?? 0} />
                    <Estadistica icono="completado" acento={COLORES_ICONO.verde} etiqueta="Lecciones" valor={`${stats.leccionesCompletadas ?? 0} / ${stats.totalLecciones ?? 0}`} />
                    <Estadistica icono="trofeo" acento={COLORES_ICONO.oro} etiqueta="Cursos terminados" valor={stats.cursosCompletados ?? 0} />
                  </View>

                  {(stats.cursos || []).map((curso) => {
                    const porcentaje = Math.min(100, Math.max(0, Number(curso.porcentaje) || 0));
                    return (
                      <View key={curso.id} style={styles.curso}>
                        <View style={styles.cursoTitulo}>
                          <TextoConIcono nombre={curso.completado ? 'completado' : 'guitarra'} tamano={18} acento={curso.completado ? COLORES_ICONO.verde : undefined} contenedorStyle={styles.cursoNombreFila} style={styles.cursoNombre} numberOfLines={1}>{curso.nombre}</TextoConIcono>
                          <Text style={styles.cursoPorcentaje}>{porcentaje}%</Text>
                        </View>
                        <View style={styles.barraFondo}>
                          <View style={[styles.barraRelleno, { width: `${porcentaje}%` }]} />
                        </View>
                      </View>
                    );
                  })}
                </>
              ) : (
                <View style={styles.privado}>
                  <Icono nombre="candado" tamano={48} />
                  <Text style={styles.privadoTitulo}>Este perfil es privado</Text>
                  <Text style={styles.privadoTexto}>Vas a poder ver sus estadísticas cuando acepte tu solicitud.</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
      {moderando && !!datos && (
        <DenunciarBloquearModal
          miId={miId}
          perfil={{ id: otroId, nombre: datos.nombre, username: datos.username }}
          mensaje={null}
          bloqueado={datos.bloqueado}
          onCerrar={() => setModerando(false)}
          onBloqueado={recargar}
          onDesbloqueado={recargar}
        />
      )}
      <LoadingModal visible={consulta.isLoading} text="Cargando perfil..." />
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  error: { color: COLORES.rosa, fontSize: 14, textAlign: 'center', marginTop: 10 },
  fila: { flex: 1, flexDirection: 'row', gap: 20 },
  columnaPerfil: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  perfilContenido: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  nombre: { color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
  detalle: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4, textAlign: 'center' },
  acciones: { width: '100%', marginTop: 10 },
  bloqueado: { color: COLORES.rosa, fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
  estado: { color: COLORES.verde, fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginBottom: 2 },
  columnaStats: { flex: 1.6 },
  statsContenido: { flexGrow: 1, paddingBottom: 10 },
  statsFila: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  statCard: { flexGrow: 1, flexBasis: 130, alignItems: 'center', padding: 12, borderRadius: 14, backgroundColor: 'rgba(178,140,255,0.15)', borderWidth: 1, borderColor: 'rgba(178,140,255,0.5)' },
  statValor: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginTop: 2 },
  statEtiqueta: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2, textAlign: 'center' },
  curso: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 12, marginBottom: 8 },
  cursoTitulo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  cursoNombreFila: { flex: 1 },
  cursoNombre: { color: '#fff', fontSize: 14, fontWeight: '600' },
  cursoPorcentaje: { color: COLORES.verde, fontSize: 14, fontWeight: 'bold', marginLeft: 10 },
  barraFondo: { height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.35)', overflow: 'hidden' },
  barraRelleno: { height: '100%', backgroundColor: COLORES.lila },
  privado: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  privadoTitulo: { color: '#fff', fontSize: 18, fontWeight: 'bold', fontFamily: FUENTE_TITULO, marginTop: 8 },
  privadoTexto: { color: 'rgba(255,255,255,0.75)', fontSize: 14, textAlign: 'center', marginTop: 4 },
});
