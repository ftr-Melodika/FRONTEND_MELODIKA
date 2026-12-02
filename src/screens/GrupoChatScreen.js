// Archivo: src/screens/GrupoChatScreen.js
// Chat de un grupo. Los mensajes nuevos se consultan cada 5 segundos mientras la pantalla está visible.
// A la derecha, dos pestañas: los miembros (y el código, si el grupo es privado) y el ranking del grupo.
// A un grupo privado se entra con su código.
import { useCallback, useContext, useRef, useState } from 'react';
import { View, Text, FlatList, TextInput, StyleSheet } from 'react-native';
import { useAlturaTeclado } from '../hooks/useAlturaTeclado';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../components/Background';
import { Button } from '../components/Button';
import { LoadingModal } from '../components/LoadingModal';
import { ScreenHeader } from '../components/ScreenHeader';
import { EntradaCodigo } from '../components/grupos/EntradaCodigo';
import { MensajeChat } from '../components/grupos/MensajeChat';
import { PanelGrupo } from '../components/grupos/PanelGrupo';
import { AuthContext } from '../context/AuthContext';
import { useServicioGrupos, useServicioRankings } from '../hooks/useServicios';
import { SIN_RANKING, combinar, unirOrdenado } from '../utils/mensajesChat';

const INTERVALO_MS = 5000;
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
  const [mensajes, setMensajes] = useState([]);
  const [hayMasAnteriores, setHayMasAnteriores] = useState(false);
  const [cargandoAnteriores, setCargandoAnteriores] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [sinConexion, setSinConexion] = useState(false);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [uniendo, setUniendo] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);
  const [ranking, setRanking] = useState(SIN_RANKING);
  const [accionRanking, setAccionRanking] = useState(false);

  // Si el ranking falla no tiramos abajo el chat: simplemente no se muestran las acciones de ranking
  const cargarRanking = useCallback(async () => {
    try {
      setRanking(await rankingsService.deGrupo(miId, grupoId));
    } catch (e) {
      setRanking(SIN_RANKING);
    }
  }, [miId, grupoId]);

  // La consulta periódica pide "lo que vino después" del último mensaje que TRAJO EL SERVIDOR, sin reiniciar el intervalo.
  // Un mensaje que acabo de enviar no mueve este marcador: si otra persona escribió justo antes que yo y todavía
  // no lo habíamos descargado, quedaría atrás del marcador y nunca aparecería.
  const ultimoIdRef = useRef(null);
  const recordarUltimoDelServidor = (lista) => {
    if (lista.length > 0) ultimoIdRef.current = lista[lista.length - 1].id;
  };
  const mensajesRef = useRef([]);
  mensajesRef.current = mensajes;

  const cargarTodo = useCallback(async () => {
    const detalle = await gruposService.obtener(miId, grupoId);
    let lista = [];
    let hayMas = false;
    if (detalle?.unido) {
      const respuesta = await gruposService.mensajes(miId, grupoId);
      lista = respuesta.mensajes;
      hayMas = respuesta.hayMasAnteriores;
    }
    return { detalle, lista, hayMas };
  }, [miId, grupoId]);

  useFocusEffect(
    useCallback(() => {
      let cancelado = false;
      (async () => {
        setError(null);
        try {
          const { detalle, lista, hayMas } = await cargarTodo();
          if (cancelado) return;
          setGrupo(detalle);
          // Si ya había mensajes cargados (volvimos al chat), se conservan los anteriores y se suma lo nuevo
          if (mensajesRef.current.length === 0) setHayMasAnteriores(hayMas);
          recordarUltimoDelServidor(lista);
          setMensajes((actuales) => unirOrdenado(actuales, lista));
          if (detalle?.unido) cargarRanking();
        } catch (e) {
          if (!cancelado) setError(e.message);
        } finally {
          if (!cancelado) setLoading(false);
        }
      })();
      return () => { cancelado = true; };
    }, [cargarTodo, cargarRanking])
  );

  // Depende de "unido" para arrancar también cuando el usuario se une desde esta misma pantalla
  const unido = !!grupo?.unido;
  useFocusEffect(
    useCallback(() => {
      if (!unido) return undefined;
      let cancelado = false;
      const consultarNuevos = async () => {
        try {
          const params = ultimoIdRef.current ? { despues: ultimoIdRef.current } : undefined;
          const { mensajes: nuevos } = await gruposService.mensajes(miId, grupoId, params);
          if (cancelado) return;
          setSinConexion(false);
          if (nuevos.length > 0) {
            recordarUltimoDelServidor(nuevos);
            setMensajes((actuales) => combinar(actuales, nuevos));
          }
          // Si alguien invitó al ranking mientras el chat está abierto, el ranking guardado quedó viejo:
          // sin esto la invitación nueva diría "Este ranking ya no existe" y no se podría aceptar
          if (nuevos.some((m) => m.tipo === 'invitacion_ranking')) cargarRanking();
        } catch (e) {
          if (!cancelado) setSinConexion(true);
        }
      };
      const intervalo = setInterval(consultarNuevos, INTERVALO_MS);
      return () => {
        cancelado = true;
        clearInterval(intervalo);
      };
    }, [unido, miId, grupoId, cargarRanking])
  );

  const cargarAnteriores = async () => {
    if (cargandoAnteriores || mensajes.length === 0) return;
    setCargandoAnteriores(true);
    try {
      const { mensajes: anteriores, hayMasAnteriores: hayMas } = await gruposService.mensajes(miId, grupoId, { antes: mensajes[0].id });
      const ids = new Set(mensajes.map((m) => m.id));
      setMensajes((actuales) => [...anteriores.filter((m) => !ids.has(m.id)), ...actuales]);
      setHayMasAnteriores(hayMas);
    } catch (e) {
      setErrorEnvio(e.message);
    } finally {
      setCargandoAnteriores(false);
    }
  };

  const enviar = async () => {
    const contenido = texto.trim();
    if (!contenido || enviando) return;
    setEnviando(true);
    setErrorEnvio(null);
    try {
      const mensaje = await gruposService.enviarMensaje(miId, grupoId, contenido);
      setTexto('');
      setMensajes((actuales) => combinar(actuales, [mensaje])); // No mueve el marcador (ver ultimoIdRef)
    } catch (e) {
      // El texto queda en la caja para poder reintentar sin volver a escribirlo
      setErrorEnvio(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const recargarTrasUnirse = async () => {
    const { detalle, lista, hayMas } = await cargarTodo();
    setGrupo(detalle);
    setHayMasAnteriores(hayMas);
    recordarUltimoDelServidor(lista);
    setMensajes(lista);
    cargarRanking();
  };

  const unirse = async () => {
    setUniendo(true);
    setError(null);
    try {
      await gruposService.unirse(miId, grupoId);
      await recargarTrasUnirse();
    } catch (e) {
      setError(e.message);
    } finally {
      setUniendo(false);
    }
  };

  // Grupo privado: si el código está mal, el error lo muestra la caja del código
  const unirseConCodigo = async (codigo) => {
    await gruposService.unirse(miId, grupoId, codigo);
    await recargarTrasUnirse();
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
    // La invitación llega como mensaje del chat: la pedimos ya, sin esperar los 5 segundos
    const params = ultimoIdRef.current ? { despues: ultimoIdRef.current } : undefined;
    const { mensajes: nuevos } = await gruposService.mensajes(miId, grupoId, params);
    if (nuevos.length > 0) {
      recordarUltimoDelServidor(nuevos);
      setMensajes((actuales) => combinar(actuales, nuevos));
    }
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
    />
  );

  const volver = <Button title="Volver" icono="volver" variant="back" onPress={() => navigation.goBack()} />;

  return (
    <Background>
      {/* Con la app de borde a borde el teclado no achica la pantalla: se deja ese espacio abajo */}
      <View style={[styles.flex, { paddingBottom: alturaTeclado }]}>
        <View style={[styles.container, { paddingLeft: Math.max(insets.left, 20), paddingRight: Math.max(insets.right, 20) }]}>
          <ScreenHeader title={grupo?.nombre || nombreInicial || 'Grupo'} right={volver} />

          {!!error && <Text style={styles.error}>{error}</Text>}

          {!!grupo && !grupo.unido && (
            <View style={styles.sinUnir}>
              {!!grupo.descripcion && <Text style={styles.descripcion}>{grupo.descripcion}</Text>}
              {grupo.esPrivado ? (
                <>
                  <Text style={styles.descripcion}>🔒 Este grupo es privado. Pedile el código a alguien del grupo.</Text>
                  <EntradaCodigo onEntrar={unirseConCodigo} textoBoton="Unirme" style={styles.codigoSinUnir} />
                </>
              ) : (
                <>
                  <Text style={styles.descripcion}>Unite al grupo para leer y mandar mensajes.</Text>
                  <Button title="Unirme" onPress={unirse} loading={uniendo} style={styles.botonUnirme} />
                </>
              )}
            </View>
          )}

          {!!grupo?.unido && (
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
                      <Button title="Ver mensajes anteriores" variant="link" onPress={cargarAnteriores} disabled={cargandoAnteriores} style={styles.anteriores} />
                    ) : null
                  }
                />

                {!!errorEnvio && <Text style={styles.error}>{errorEnvio}</Text>}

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
                  <Button title="Enviar" onPress={enviar} loading={enviando} disabled={!texto.trim()} style={styles.botonEnviar} />
                </View>
              </View>

              <PanelGrupo
                grupo={grupo}
                miId={miId}
                ranking={ranking}
                accionRanking={accionRanking}
                confirmandoSalida={confirmandoSalida}
                saliendo={saliendo}
                onAbrirPerfil={abrirPerfil}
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
    </Background>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, padding: 20 },
  fila: { flex: 1, flexDirection: 'row', gap: 14 },
  columnaChat: { flex: 1 },
  codigoSinUnir: { width: '60%' },
  mensajes: { flexGrow: 1, paddingVertical: 6 },
  anteriores: { alignSelf: 'center', marginVertical: 8 },
  redactor: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 6 },
  entrada: { flex: 1, minHeight: 44, maxHeight: 100, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: 'rgba(255, 255, 255, 0.3)', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: '#fff', fontSize: 15 },
  botonEnviar: { width: 100, minHeight: 44, paddingVertical: 8, marginVertical: 0 },
  sinUnir: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  descripcion: { color: 'rgba(255,255,255,0.85)', fontSize: 15, textAlign: 'center', marginBottom: 10 },
  botonUnirme: { width: 220 },
  error: { color: '#ffb3bd', fontSize: 14, textAlign: 'center', marginVertical: 6 },
  aviso: { color: 'rgba(255,255,255,0.7)', fontSize: 12, textAlign: 'center', marginBottom: 4 },
  vacio: { color: 'rgba(255,255,255,0.8)', fontSize: 15, textAlign: 'center', marginTop: 20 },
});
