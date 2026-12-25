// Archivo: src/screens/aprender/CursosScreen.js
// Primero se ven los cursos; al elegir uno, sus ejercicios. Al volver de una lección se queda en el curso.
// El tutorial de bienvenida pasa por acá un momento: la lista de cursos y el mapa de clases (arranca en Inicio).
import { useState, useContext, useCallback, useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, BackHandler } from 'react-native';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { SideMenu } from '../../components/menu/SideMenu';
import { ModalNotificaciones } from '../../components/avisos/ModalNotificaciones';
import { AuthContext } from '../../context/AuthContext';

import { HeaderHome } from '../../components/home/HeaderHome';
import { CourseMap } from '../../components/home/CourseMap';
import { CourseList } from '../../components/home/CourseList';
import { TarjetasSkeleton } from '../../components/ui/estados/Skeleton';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { useTutorialEnPantalla } from '../../hooks/tutorial/useTutorialEnPantalla';
import { useConfirmarSalidaTutorial } from '../../hooks/tutorial/useConfirmarSalidaTutorial';
import { FASES } from '../../context/TutorialContext';
import { VARIANTES } from '../../utils/tutorial/recorrido';
import { estadoDesdeMenu } from '../../utils/navegacion';
import { CapaTutorial } from '../../components/tutorial/CapaTutorial';
import { InvitacionMuestra } from '../../components/tutorial/BienvenidaTutorial';
import { ESCENAS, TIPOS_PASO } from '../../utils/tutorial/pasos';

import { useAbrirPendiente } from '../../hooks/leccion/useAbrirPendiente';
import { useMapa, usePendientes, useActualizarAlEnfocar, mensajeError, datosDesactualizados, TEXTO_DATOS_DESACTUALIZADOS } from '../../hooks/useConsultas';
import { useCantidadNotificaciones } from '../../hooks/useNotificaciones';
import { useServicioLecciones } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { EstadoVacio } from '../../components/ui/estados/EstadoLista';
import { cursoAnteriorConPendientes, cursoAprobado, cursoDestacado, tienePendientes } from '../../utils/leccion/cursos';
import { Text } from '../../components/ui/Texto';

const MAPA_VACIO = { cursos: [], curso: null, lecciones: [] };
// Cursos a los que ya se les mostró "te quedó una clase pendiente" (una vez por vez que se abre la app)
const avisadosDePendientes = new Set();

export function CursosScreen({ navigation, route }) {
  const leccionesService = useServicioLecciones();
  const { mostrarAlerta, mostrarToast } = useAvisos();
  // Nos traemos el perfil inyectado desde el contexto
  const { userData: cuenta, perfil, refrescarPerfil } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const enfocada = useIsFocused();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notificacionesAbiertas, setNotificacionesAbiertas] = useState(false);
  // Perfil recién creado: "¡Bienvenido a Melodika!" y el recorrido con cartelitos (ver TutorialContext)
  const tutorial = useTutorial();
  const { verClaseMuestra } = useTutorialEnPantalla(tutorial, navigation);
  // null = lista de cursos; un id = los ejercicios de ese curso
  const [cursoElegido, setCursoElegido] = useState(null);

  const perfilId = perfil?.id;

  // Datos con caché: si ya se vieron, aparecen al instante y se actualizan en segundo plano
  const consultaMapa = useMapa(perfilId, cursoElegido);
  const datosMapa = consultaMapa.data ?? MAPA_VACIO;
  const mapa = useMemo(
    () => ({ ...datosMapa, cursos: datosMapa.cursos ?? [], lecciones: datosMapa.lecciones ?? [] }),
    [datosMapa]
  );
  const cargando = consultaMapa.isPending;
  // Solo cuando no hay nada para mostrar: con datos guardados se sigue viendo lo último
  const errorMapa = mensajeError(consultaMapa);

  // La campanita: ver useCantidadNotificaciones
  const notificaciones = useCantidadNotificaciones(perfilId, { enfocada });

  useActualizarAlEnfocar(consultaMapa);

  // Sin guitarra el tutorial termina acá (después de la clase de muestra): al cerrarlo se vuelve a Inicio, que es
  // donde se pide el permiso del micrófono
  // (La tarjeta final se cierra sobre la clase de muestra: se vuelve a Inicio cuando Cursos queda a la vista.)
  const ultimoPaso = useRef(null); // { variante, tipo } del último paso visto
  const volverAInicioAlTerminar = useRef(false);
  const { fase: faseTutorial, variante: varianteTutorial, paso: pasoTutorial } = tutorial;
  useEffect(() => {
    if (faseTutorial === FASES.RECORRIENDO) {
      ultimoPaso.current = { variante: varianteTutorial, tipo: pasoTutorial?.tipo };
      return;
    }
    const ultimo = ultimoPaso.current;
    ultimoPaso.current = null;
    if (ultimo?.variante === VARIANTES.SIN_GUITARRA && ultimo.tipo === TIPOS_PASO.FIN) volverAInicioAlTerminar.current = true;
  }, [faseTutorial, varianteTutorial, pasoTutorial]);
  useEffect(() => {
    if (!volverAInicioAlTerminar.current || !enfocada || faseTutorial !== FASES.LIBRE) return;
    volverAInicioAlTerminar.current = false;
    navigation.reset(estadoDesdeMenu(navigation.getState().routes, 'Home'));
  }, [enfocada, faseTutorial, navigation]);

  useEffect(() => {
    if (!perfilId) navigation.replace('SelectUser');
  }, [perfilId, navigation]);

  // Al volver a esta pantalla (ej: al terminar una lección) se refresca el perfil para tener xp/racha al día
  useFocusEffect(
    useCallback(() => {
      refrescarPerfil();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  // Con la lista de cursos a la vista, se pide de antemano el curso actual: al tocarlo ya está
  const cursos = consultaMapa.data?.cursos;
  const actualizando = consultaMapa.isFetching;
  useEffect(() => {
    // Mientras la lista se está actualizando se espera, para no armar el curso con datos viejos
    if (!perfilId || cursoElegido !== null || !cursos?.length || actualizando) return;
    const actual = cursoDestacado(cursos);
    if (!actual) return;
    queryClient.prefetchQuery({
      queryKey: ['mapa', perfilId, actual.id],
      // La lista de cursos ya está: solo se pide el detalle (mismo formato que obtenerMapa)
      queryFn: async () => {
        const detalle = await leccionesService.obtenerDetalleCurso(perfilId, actual.id);
        return { cursos, curso: { ...actual, ...detalle }, lecciones: detalle.lecciones };
      },
    });
  }, [cursos, actualizando, cursoElegido, perfilId, queryClient, leccionesService]);

  const volverACursos = useCallback(() => {
    setCursoElegido(null);
  }, []);

  // La flecha de la lista de cursos: vuelve a Inicio (si no hay pantalla anterior, lo abre)
  const volverAInicio = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'));

  // El paso del curso se explica sobre la lista de cursos (al repasar el tutorial puede haber uno abierto)
  const pasoTutorialId = tutorial.paso?.id;
  useEffect(() => {
    if (tutorial.paso?.objetivo === 'cursoActual') setCursoElegido(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pasoTutorialId]);

  // Al terminar un curso, la pantalla de la lección pide volver a la lista de cursos
  const verCursos = route?.params?.verCursos;
  useEffect(() => {
    if (!verCursos) return;
    setCursoElegido(null);
    navigation.setParams({ verCursos: false });
  }, [verCursos, navigation]);

  // "Continuar con el curso" (en Progreso) pide entrar directo a los ejercicios de ese curso
  const cursoPedido = route?.params?.cursoId;
  useEffect(() => {
    if (!cursoPedido) return;
    setCursoElegido(cursoPedido);
    navigation.setParams({ cursoId: undefined });
  }, [cursoPedido, navigation]);

  // En Android, el botón "atrás" desde los ejercicios vuelve a la lista de cursos, y durante el tutorial
  // pregunta si salir de él. Solo con Cursos a la vista: con otra pantalla encima (una lección,
  // Solicitudes), "atrás" es de esa pantalla.
  const enRecorrido = tutorial.fase === FASES.RECORRIENDO;
  const { pedirSalir } = tutorial;
  // Salir de Cursos de otra forma (gesto de volver de iPhone, "← Volver") también pregunta, mientras acá haya algo
  // del tutorial a la vista que muestre la pregunta (un cartelito de Cursos o la invitación a la clase de muestra)
  const tutorialAca = tutorial.paso?.escena === ESCENAS.CURSOS || tutorial.paso?.tipo === TIPOS_PASO.MUESTRA;
  useConfirmarSalidaTutorial(enRecorrido && tutorialAca);
  useFocusEffect(
    useCallback(() => {
      if (!cursoElegido && !enRecorrido) return undefined;
      const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
        if (enRecorrido) pedirSalir();
        else volverACursos();
        return true;
      });
      return () => suscripcion.remove();
    }, [cursoElegido, enRecorrido, pedirSalir, volverACursos])
  );

  const handleSelectCurso = (curso) => {
    if (!curso.desbloqueado) {
      mostrarAlerta('Curso bloqueado', 'Terminá el curso anterior para desbloquear este.');
      return;
    }
    setCursoElegido(curso.id);
    tutorial.tocar('cursoActual');
  };

  const handleLeccionPress = useCallback((leccion) => {
    if (leccion.estado === 'bloqueada') {
      mostrarAlerta('Ejercicio bloqueado', 'Completá los ejercicios anteriores para avanzar.');
      return;
    }
    navigation.navigate('Leccion', {
      leccion,
      cursoId: mapa.curso?.id,
      // Aprobado (aunque tenga pendientes): al terminar una clase no vuelve a festejar el curso
      cursoYaCompletado: cursoAprobado(mapa.curso),
      totalLecciones: mapa.lecciones.length,
      // Para que al terminar se pueda pasar directo al ejercicio siguiente
      lecciones: mapa.lecciones,
    });
    tutorial.tocar('claseActual'); // Con guitarra, el tutorial sigue adentro de la primera clase
  }, [navigation, mapa, mostrarAlerta, tutorial]);

  // Mientras llega el detalle del curso elegido no hay que mostrar los ejercicios del anterior
  const cursoListo = cursoElegido !== null && mapa.curso?.id === cursoElegido;
  const completadas = mapa.lecciones.filter((l) => l.estado === 'completada').length;

  // Al pasar al curso siguiente con clases salteadas atrás, se sugiere terminarlas primero
  const pendientes = usePendientes(perfilId).data;
  const abrirPendiente = useAbrirPendiente(perfilId, navigation);
  const tutorialLibre = tutorial.fase === FASES.LIBRE;
  useEffect(() => {
    const clave = `${perfilId}:${cursoElegido}`;
    if (!enfocada || !tutorialLibre || !cursoListo || avisadosDePendientes.has(clave)) return;
    const anterior = cursoAnteriorConPendientes(mapa.cursos, cursoElegido);
    const pendiente = anterior && pendientes?.find((p) => p.cursoId === anterior.id);
    if (!pendiente) return;
    avisadosDePendientes.add(clave);
    mostrarAlerta(
      'Te quedó una clase pendiente',
      `Antes de seguir, te recomendamos terminar «${pendiente.titulo}».`,
      [
        { text: 'Seguir', style: 'cancel' },
        { text: 'Ir a la clase', onPress: () => abrirPendiente(pendiente).catch((e) => mostrarToast(e.message, 'error')) },
      ]
    );
  }, [enfocada, tutorialLibre, cursoListo, cursoElegido, perfilId, mapa.cursos, pendientes, abrirPendiente, mostrarAlerta, mostrarToast]);

  let contenido = null;
  if (cargando) {
    contenido = <View style={styles.centro}><TarjetasSkeleton /></View>;
  } else if (errorMapa) {
    contenido = <View style={styles.centro}><EstadoError mensaje={errorMapa} onReintentar={() => consultaMapa.refetch()} reintentando={consultaMapa.isFetching} /></View>;
  } else if (cursoElegido === null) {
    contenido = mapa.cursos.length === 0
      ? <View style={styles.centro}><EstadoVacio texto="Todavía no hay cursos disponibles. Volvé a fijarte en un rato." /></View>
      : <CourseList cursos={mapa.cursos} onSelect={handleSelectCurso} />;
  } else if (!cursoListo) {
    contenido = <View style={styles.centro}><ActivityIndicator color="#fff" size="large" /></View>;
  } else if (mapa.lecciones.length === 0) {
    contenido = <View style={styles.centro}><Text style={styles.emptyText}>Este curso todavía no tiene ejercicios cargados.</Text></View>;
  } else {
    contenido = (
      <>
        <Button title="Volver a los cursos" icono="volver" variant="secondary" onPress={volverACursos} style={styles.botonVolver} textStyle={styles.botonVolverTexto} />
        <Text style={styles.progressText}>
          {completadas} de {mapa.lecciones.length} ejercicios completados
          {mapa.curso?.completado ? '  •  ¡Curso terminado!' : ''}
          {tienePendientes(mapa.curso) ? (Number(mapa.curso.pendientes) === 1 ? '  •  Te queda 1 clase pendiente' : `  •  Te quedan ${mapa.curso.pendientes} clases pendientes`) : ''}
        </Text>
        <CourseMap lecciones={mapa.lecciones} onLeccionPress={handleLeccionPress} />
      </>
    );
  }

  return (
    <Background>

      <View style={[styles.mainContainer, { paddingLeft: Math.max(insets.left, 15), paddingRight: Math.max(insets.right, 15) }]}>
        <HeaderHome
          perfil={perfil}
          cuenta={cuenta}
          curso={cursoListo ? mapa.curso : null}
          onVolver={cursoElegido !== null ? volverACursos : undefined}
          onVolverInicio={cursoElegido === null ? volverAInicio : undefined}
          conObjetivosTutorial={false}
          onOpenMenu={() => setIsMenuOpen(true)}
          notificaciones={notificaciones}
          onOpenNotificaciones={() => setNotificacionesAbiertas(true)}
        />
        {datosDesactualizados(consultaMapa) && <Text style={styles.textoDesactualizado}>{TEXTO_DATOS_DESACTUALIZADOS}</Text>}
        {contenido}
      </View>

      <SideMenu
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
      {notificacionesAbiertas && (
        <ModalNotificaciones perfilId={perfilId} navigation={navigation} onCerrar={() => setNotificacionesAbiertas(false)} />
      )}
      {/* Tutorial de bienvenida: los cartelitos de esta pantalla (la lista de cursos y el mapa de clases) */}
      {enfocada && <CapaTutorial escena={ESCENAS.CURSOS} />}
      {enfocada && tutorial.paso?.tipo === TIPOS_PASO.MUESTRA && (
        <InvitacionMuestra onVer={verClaseMuestra} onSaltear={tutorial.pedirSalir} />
      )}
    </Background>
  );
}

const styles = StyleSheet.create({
  textoDesactualizado: { color: '#ffd35c', fontSize: 12, textAlign: 'center', marginBottom: 4 },
  mainContainer: { flex: 1, padding: 15 },
  botonVolver: { alignSelf: 'flex-start', width: 'auto', minHeight: 40, paddingVertical: 8, paddingHorizontal: 16, marginTop: 0, marginBottom: 6 },
  botonVolverTexto: { fontSize: 14 },
  progressText: { color: '#fff', fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 10 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#fff', fontSize: 16 },
});
