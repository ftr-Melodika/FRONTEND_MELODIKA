// Archivo: src/screens/aprender/HomeScreen.js
// Primero se ven los cursos; al elegir uno, sus ejercicios. Al volver de una lección se queda en el curso.
import { useState, useContext, useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, BackHandler } from 'react-native';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { SideMenu } from '../../components/menu/SideMenu';
import { AuthContext } from '../../context/AuthContext';

import { HeaderHome } from '../../components/home/HeaderHome';
import { CourseMap } from '../../components/home/CourseMap';
import { CourseList } from '../../components/home/CourseList';
import { AvisoPendiente } from '../../components/home/AvisoPendiente';
import { useAvisoPendiente } from '../../hooks/useAvisoPendiente';
import { TarjetasSkeleton } from '../../components/ui/Skeleton';
import { PrimeraCuerdaModal } from '../../components/microfono/PrimeraCuerdaModal';
import { useMicrofonoEnInicio } from '../../hooks/microfono/useMicrofonoEnInicio';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { FASES } from '../../context/TutorialContext';
import { CapaTutorial } from '../../components/tutorial/CapaTutorial';
import { BienvenidaTutorial, InvitacionMuestra } from '../../components/tutorial/BienvenidaTutorial';
import { ESCENAS, TIPOS_PASO, esEscenaDeClase } from '../../utils/tutorial/pasos';

import { useMapa, useCantidadSolicitudes, useActualizarAlEnfocar, mensajeError, datosDesactualizados, TEXTO_DATOS_DESACTUALIZADOS } from '../../hooks/useConsultas';
import { useServicioLecciones } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';
import { EstadoError } from '../../components/ui/EstadoError';
import { EstadoVacio } from '../../components/ui/EstadoLista';
import { cursoAprobado, cursoDestacado, tienePendientes } from '../../utils/leccion/cursos';

const INTERVALO_NOTIFICACIONES_MS = 30000;
const MAPA_VACIO = { cursos: [], curso: null, lecciones: [] };
const MARGEN_AVISO_ARRIBA = 72; // Debajo del encabezado de Inicio

export function HomeScreen({ navigation, route }) {
  const leccionesService = useServicioLecciones();
  const { mostrarAlerta } = useAvisos();
  // Nos traemos el perfil inyectado desde el contexto
  const { userData: cuenta, perfil, refrescarPerfil } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const enfocada = useIsFocused();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Perfil recién creado: "¡Bienvenido a Melodika!" y el recorrido con cartelitos (ver TutorialContext)
  const tutorial = useTutorial();
  const tutorialLibre = tutorial.fase === FASES.LIBRE;
  const pasoCuerda = tutorial.paso?.tipo === TIPOS_PASO.CUERDA;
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

  // La campanita: se actualiza al volver a esta pantalla y cada 30 s mientras está visible.
  // Si la consulta falla se mantiene el último número.
  const consultaSolicitudes = useCantidadSolicitudes(perfilId, { intervalo: enfocada ? INTERVALO_NOTIFICACIONES_MS : false });
  const solicitudesPendientes = consultaSolicitudes.data ?? 0;

  useActualizarAlEnfocar(consultaMapa);
  useActualizarAlEnfocar(consultaSolicitudes);

  // Cartelito que recuerda una clase pendiente (salteada, o de cejilla que no salió)
  const avisoPendiente = useAvisoPendiente(perfilId, navigation);

  // El permiso del micrófono: la primera vez que se llega (si hay tutorial, al terminarlo) y, en el paso
  // "Tocá cualquier cuerda" (con guitarra), antes de mostrarlo
  const cuerdaLista = useMicrofonoEnInicio({ activo: enfocada && !cargando && (tutorialLibre || pasoCuerda), bienvenida: pasoCuerda });
  // La bienvenida espera a que estén los cursos: el recorrido los muestra
  const mostrarBienvenida = tutorial.fase === FASES.OFRECIDO && enfocada && !cargando && !errorMapa;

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

  // Sin guitarra: la clase de muestra, donde siguen los cartelitos
  const verClaseMuestra = () => {
    tutorial.avanzar();
    navigation.navigate('ClaseMuestra');
  };

  // El recorrido arranca en la lista de cursos
  const empezarTutorial = (conGuitarra) => {
    setCursoElegido(null);
    tutorial.empezar(conGuitarra);
  };

  // El paso del curso se explica sobre la lista de cursos (al repasar el tutorial puede haber uno abierto)
  const pasoTutorialId = tutorial.paso?.id;
  useEffect(() => {
    if (tutorial.paso?.objetivo === 'cursoActual') setCursoElegido(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pasoTutorialId]);

  // Terminados los cartelitos del menú (o salteado el tutorial desde ahí), el menú se cierra solo
  const pasoEnMenu = tutorial.paso?.escena === ESCENAS.MENU;
  const [menuDelTutorial, setMenuDelTutorial] = useState(false);
  useEffect(() => {
    if (pasoEnMenu) setMenuDelTutorial(true);
    else if (menuDelTutorial) {
      setMenuDelTutorial(false);
      setIsMenuOpen(false);
    }
  }, [pasoEnMenu, menuDelTutorial]);

  // Si se vuelve a Inicio con el tutorial todavía en la clase (se salió de ella sin terminarlo), se da por terminado
  const escenaTutorial = useRef(null);
  escenaTutorial.current = tutorial.paso?.escena ?? null;
  const { terminar: terminarTutorial } = tutorial;
  useFocusEffect(
    useCallback(() => {
      if (esEscenaDeClase(escenaTutorial.current)) terminarTutorial();
    }, [terminarTutorial])
  );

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
  // pregunta si salir de él. Solo con Inicio a la vista: con otra pantalla encima (una lección,
  // Solicitudes), "atrás" es de esa pantalla.
  const enRecorrido = tutorial.fase === FASES.RECORRIENDO;
  const { pedirSalir } = tutorial;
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
          onOpenMenu={() => {
            setIsMenuOpen(true);
            tutorial.tocar('botonMenu');
          }}
          solicitudesPendientes={solicitudesPendientes}
          onOpenNotificaciones={() => navigation.navigate('Solicitudes')}
        />
        {datosDesactualizados(consultaMapa) && <Text style={styles.textoDesactualizado}>{TEXTO_DATOS_DESACTUALIZADOS}</Text>}
        {contenido}
      </View>

      <SideMenu
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
      {avisoPendiente.pregunta && enfocada && !isMenuOpen && tutorialLibre && !cuerdaLista && (
        <AvisoPendiente
          pregunta={avisoPendiente.pregunta}
          cursoTitulo={avisoPendiente.pendiente.cursoTitulo}
          onVamos={avisoPendiente.vamos}
          onMasTarde={avisoPendiente.masTarde}
          enCurso={avisoPendiente.enCurso}
          error={avisoPendiente.error}
          top={insets.top + MARGEN_AVISO_ARRIBA}
          right={Math.max(insets.right, 15)}
        />
      )}
      {/* Solo con Inicio a la vista: usa el micrófono y puede haber una invitación encima */}
      <PrimeraCuerdaModal visible={cuerdaLista} onCerrar={tutorial.avanzar} />

      {/* Tutorial de bienvenida: la tarjeta inicial y los cartelitos de Inicio (la final va en App.js) */}
      {enfocada && <CapaTutorial escena={ESCENAS.INICIO} />}
      {mostrarBienvenida && (
        <BienvenidaTutorial
          nombre={perfil?.nombre}
          onConGuitarra={() => empezarTutorial(true)}
          onSinGuitarra={() => empezarTutorial(false)}
          onSaltear={tutorial.terminar}
        />
      )}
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
