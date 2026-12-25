// Archivo: src/screens/aprender/InicioScreen.js
// El Inicio: un resumen en dos columnas. A la izquierda, lo de aprender (el curso en el que estás, la clase
// pendiente y los avances); a la derecha, lo social (notificaciones y los grupos con charla más reciente).
// Es la primera pantalla al elegir perfil, y a la que lleva "atrás" desde las pantallas del menú.
// Acá arranca el tutorial de bienvenida (los cartelitos de Inicio y del menú; sigue en Cursos y en la clase).
import { useState, useContext, useCallback, useEffect } from 'react';
import { View, ScrollView, StyleSheet, BackHandler } from 'react-native';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { SideMenu } from '../../components/menu/SideMenu';
import { ModalNotificaciones } from '../../components/avisos/ModalNotificaciones';
import { HeaderHome } from '../../components/home/HeaderHome';
import { TarjetaSeguirAprendiendo } from '../../components/home/TarjetaSeguirAprendiendo';
import { AvisoPendiente } from '../../components/home/AvisoPendiente';
import { TarjetasAvances } from '../../components/home/TarjetasAvances';
import { AvisoNotificaciones } from '../../components/home/AvisoNotificaciones';
import { GruposRecientes } from '../../components/home/GruposRecientes';
import { PrimeraCuerdaModal } from '../../components/microfono/PrimeraCuerdaModal';
import { CapaTutorial } from '../../components/tutorial/CapaTutorial';
import { ObjetivoTutorial } from '../../components/tutorial/ObjetivoTutorial';
import { BienvenidaTutorial, InvitacionMuestra } from '../../components/tutorial/BienvenidaTutorial';
import { ConfirmarSalidaTutorial } from '../../components/tutorial/ConfirmarSalidaTutorial';
import { AuthContext } from '../../context/AuthContext';
import { useInicio } from '../../hooks/useInicio';
import { useCantidadNotificaciones } from '../../hooks/useNotificaciones';
import { useAvisoPendiente } from '../../hooks/useAvisoPendiente';
import { useMicrofonoEnInicio } from '../../hooks/microfono/useMicrofonoEnInicio';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { useTutorialEnPantalla } from '../../hooks/tutorial/useTutorialEnPantalla';
import { FASES } from '../../context/TutorialContext';
import { ESCENAS, TIPOS_PASO } from '../../utils/tutorial/pasos';
import { estadoDesdeMenu } from '../../utils/navegacion';

export function InicioScreen({ navigation }) {
  const { userData: cuenta, perfil, refrescarPerfil } = useContext(AuthContext);
  const perfilId = perfil?.id;
  const insets = useSafeAreaInsets();
  const enfocada = useIsFocused();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notificacionesAbiertas, setNotificacionesAbiertas] = useState(false);

  const inicio = useInicio(perfil, { enfocada });
  const avisoPendiente = useAvisoPendiente(perfilId, navigation);
  const notificaciones = useCantidadNotificaciones(perfilId, { enfocada });
  const tutorial = useTutorial();
  const { verClaseMuestra } = useTutorialEnPantalla(tutorial, navigation);
  const tutorialLibre = tutorial.fase === FASES.LIBRE;

  const pasoCuerda = tutorial.paso?.tipo === TIPOS_PASO.CUERDA;

  // El permiso del micrófono: la primera vez que se llega acá (con un perfil nuevo, al terminar el tutorial) y,
  // en el paso "Tocá cualquier cuerda" (con guitarra), antes de mostrarlo
  const cuerdaLista = useMicrofonoEnInicio({
    activo: enfocada && !inicio.curso.cargando && (tutorialLibre || pasoCuerda),
    bienvenida: pasoCuerda,
  });
  // La bienvenida espera a que cargue el curso (si falla, el recorrido saltea lo que depende de él)
  const mostrarBienvenida = tutorial.fase === FASES.OFRECIDO && enfocada && !inicio.curso.cargando;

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

  // En Android, el botón "atrás" a mitad del tutorial pregunta si salir de él (solo con Inicio a la vista)
  const enRecorrido = tutorial.fase === FASES.RECORRIENDO;
  const { pedirSalir } = tutorial;
  const esperandoCuerda = pasoCuerda && !cuerdaLista;
  useFocusEffect(
    useCallback(() => {
      if (!enRecorrido) return undefined;
      const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
        // En "Tocá cualquier cuerda", mientras se prepara el micrófono todavía no hay nada a la vista que
        // muestre la pregunta: el "atrás" espera (después lo atiende la tarjeta)
        if (!esperandoCuerda) pedirSalir();
        return true;
      });
      return () => suscripcion.remove();
    }, [enRecorrido, esperandoCuerda, pedirSalir])
  );

  // Como desde el menú: queda Inicio + esa pantalla, así "atrás" vuelve acá
  const abrir = (pantalla, params) => navigation.reset(estadoDesdeMenu(navigation.getState().routes, pantalla, params));

  const pendiente = avisoPendiente.pregunta ? (
    <AvisoPendiente
      pregunta={avisoPendiente.pregunta}
      cursoTitulo={avisoPendiente.pendiente.cursoTitulo}
      onVamos={avisoPendiente.vamos}
      onMasTarde={avisoPendiente.masTarde}
      enCurso={avisoPendiente.enCurso}
      error={avisoPendiente.error}
    />
  ) : null;

  return (
    <Background>
      <View style={[styles.contenedor, { paddingLeft: Math.max(insets.left, 15), paddingRight: Math.max(insets.right, 15) }]}>
        <HeaderHome
          perfil={perfil}
          cuenta={cuenta}
          titulo="Inicio"
          iconoTitulo="casa"
          conSaludo
          onOpenMenu={() => {
            setIsMenuOpen(true);
            tutorial.tocar('botonMenu');
          }}
          notificaciones={notificaciones}
          onOpenNotificaciones={() => setNotificacionesAbiertas(true)}
        />

        <View style={styles.columnas}>
          {/* Izquierda: lo de aprender */}
          <ScrollView style={styles.columnaAprender} contentContainerStyle={styles.columnaAprenderContenido} showsVerticalScrollIndicator={false}>
            <TarjetaSeguirAprendiendo
              estado={inicio.curso}
              onSeguir={(curso) => {
                abrir('Cursos', { cursoId: curso.id });
                tutorial.tocar('botonSeguir');
              }}
              onVerCursos={() => {
                abrir('Cursos');
                tutorial.tocar('botonVerCursos');
              }}
              pendiente={pendiente}
            />
            <TarjetasAvances avances={inicio.avances} onAbrir={(pantalla) => abrir(pantalla)} />
          </ScrollView>

          {/* Derecha: lo social */}
          <ObjetivoTutorial id="columnaSocial" style={styles.columnaSocial}>
            <ScrollView contentContainerStyle={styles.columnaContenido} showsVerticalScrollIndicator={false}>
              <AvisoNotificaciones estado={inicio.notificaciones} onAbrir={() => navigation.navigate('Solicitudes')} />
              <GruposRecientes
                estado={inicio.grupos}
                onAbrirGrupo={(grupo) => navigation.navigate('GrupoChat', { grupoId: grupo.id, nombre: grupo.nombre })}
                onVerTodos={() => abrir('Grupos')}
              />
            </ScrollView>
          </ObjetivoTutorial>
        </View>
      </View>

      <SideMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      {notificacionesAbiertas && (
        <ModalNotificaciones perfilId={perfilId} navigation={navigation} onCerrar={() => setNotificacionesAbiertas(false)} />
      )}
      {/* Solo con Inicio a la vista: usa el micrófono y puede haber una invitación encima */}
      {/* "Ahora no" pasa al paso siguiente; el "atrás" de Android pregunta si salir del tutorial */}
      <PrimeraCuerdaModal
        visible={cuerdaLista}
        onCerrar={tutorial.avanzar}
        onAtras={tutorial.pedirSalir}
        reemplazo={tutorial.confirmandoSalida ? <ConfirmarSalidaTutorial centrado /> : null}
      />

      {/* Tutorial de bienvenida: la tarjeta inicial y los cartelitos de Inicio (la final va en App.js) */}
      {enfocada && <CapaTutorial escena={ESCENAS.INICIO} />}
      {mostrarBienvenida && (
        <BienvenidaTutorial
          nombre={perfil?.nombre}
          onConGuitarra={() => tutorial.empezar(true)}
          onSinGuitarra={() => tutorial.empezar(false)}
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
  contenedor: { flex: 1, padding: 15 },
  columnas: { flex: 1, flexDirection: 'row', gap: 16 },
  columnaAprender: { flex: 1.25 },
  columnaSocial: { flex: 1 },
  columnaContenido: { paddingBottom: 20 },
  columnaAprenderContenido: { flexGrow: 1, paddingBottom: 20 },
});
