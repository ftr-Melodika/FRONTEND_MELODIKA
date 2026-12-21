// Archivo: src/screens/aprender/InicioScreen.js
// El Inicio: un resumen en dos columnas. A la izquierda, lo de aprender (el curso en el que estás, la clase
// pendiente y los avances); a la derecha, lo social (notificaciones y los grupos con charla más reciente).
// Es la primera pantalla al elegir perfil, y a la que lleva "atrás" desde las pantallas del menú.
import { useState, useContext, useCallback, useEffect, useRef } from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { SideMenu } from '../../components/menu/SideMenu';
import { HeaderHome } from '../../components/home/HeaderHome';
import { TarjetaSeguirAprendiendo } from '../../components/home/TarjetaSeguirAprendiendo';
import { AvisoPendiente } from '../../components/home/AvisoPendiente';
import { TarjetasAvances } from '../../components/home/TarjetasAvances';
import { AvisoNotificaciones } from '../../components/home/AvisoNotificaciones';
import { GruposRecientes } from '../../components/home/GruposRecientes';
import { AuthContext } from '../../context/AuthContext';
import { useInicio } from '../../hooks/useInicio';
import { useAvisoPendiente } from '../../hooks/useAvisoPendiente';
import { useMicrofonoEnInicio } from '../../hooks/microfono/useMicrofonoEnInicio';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { FASES } from '../../context/TutorialContext';
import { ESCENAS, esEscenaDeClase } from '../../utils/tutorial/pasos';
import { estadoDesdeMenu } from '../../utils/navegacion';
import { FUENTE_TITULO } from '../../theme/fuentes';

export function InicioScreen({ navigation }) {
  const { userData: cuenta, perfil, refrescarPerfil } = useContext(AuthContext);
  const perfilId = perfil?.id;
  const insets = useSafeAreaInsets();
  const enfocada = useIsFocused();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const inicio = useInicio(perfil, { enfocada });
  const avisoPendiente = useAvisoPendiente(perfilId, navigation);
  const tutorial = useTutorial();
  const tutorialLibre = tutorial.fase === FASES.LIBRE;

  // El permiso del micrófono se pide la primera vez que se llega acá (con un perfil nuevo, al terminar el tutorial)
  useMicrofonoEnInicio({ activo: enfocada && tutorialLibre && !inicio.curso.cargando, bienvenida: false });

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

  // Por ahora el tutorial de bienvenida corre sobre la lista de cursos: si toca mostrarlo, se va a Cursos.
  // (Se adapta a Inicio más adelante.)
  const tutorialEnCursos = tutorial.fase === FASES.OFRECIDO
    || (tutorial.fase === FASES.RECORRIENDO && tutorial.paso?.escena === ESCENAS.INICIO);
  useEffect(() => {
    if (enfocada && tutorialEnCursos) navigation.navigate('Cursos');
  }, [enfocada, tutorialEnCursos, navigation]);

  // Si se vuelve acá con el tutorial todavía en la clase (se salió de ella sin terminarlo), se da por terminado
  const escenaTutorial = useRef(null);
  escenaTutorial.current = tutorial.paso?.escena ?? null;
  const { terminar: terminarTutorial } = tutorial;
  useFocusEffect(
    useCallback(() => {
      if (esEscenaDeClase(escenaTutorial.current)) terminarTutorial();
    }, [terminarTutorial])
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
          conObjetivosTutorial={false}
          onOpenMenu={() => setIsMenuOpen(true)}
          solicitudesPendientes={inicio.notificaciones.cantidad}
          onOpenNotificaciones={() => navigation.navigate('Solicitudes')}
        />

        <View style={styles.columnas}>
          {/* Izquierda: lo de aprender */}
          <ScrollView style={styles.columnaAprender} contentContainerStyle={styles.columnaContenido} showsVerticalScrollIndicator={false}>
            <TarjetaSeguirAprendiendo
              estado={inicio.curso}
              onSeguir={(curso) => abrir('Cursos', { cursoId: curso.id })}
              onVerCursos={() => abrir('Cursos')}
              pendiente={pendiente}
            />
            <TarjetasAvances avances={inicio.avances} onAbrir={(pantalla) => abrir(pantalla)} />
          </ScrollView>

          {/* Derecha: lo social */}
          <ScrollView style={styles.columnaSocial} contentContainerStyle={styles.columnaContenido} showsVerticalScrollIndicator={false}>
            <Text style={styles.titulo}>Notificaciones</Text>
            <AvisoNotificaciones estado={inicio.notificaciones} onAbrir={() => navigation.navigate('Solicitudes')} />
            <GruposRecientes
              estado={inicio.grupos}
              onAbrirGrupo={(grupo) => navigation.navigate('GrupoChat', { grupoId: grupo.id, nombre: grupo.nombre })}
              onVerTodos={() => abrir('Grupos')}
            />
          </ScrollView>
        </View>
      </View>

      <SideMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </Background>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 15 },
  columnas: { flex: 1, flexDirection: 'row', gap: 16 },
  columnaAprender: { flex: 1.25 },
  columnaSocial: { flex: 1 },
  columnaContenido: { paddingBottom: 20 },
  titulo: { color: '#fff', fontSize: 17, fontWeight: 'bold', fontFamily: FUENTE_TITULO, marginBottom: 8 },
});
