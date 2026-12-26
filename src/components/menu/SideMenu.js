import { useCallback, useEffect, useRef, useState, useContext } from 'react';
import { View, StyleSheet, Animated, Platform, Pressable, ScrollView, Modal, Linking } from 'react-native';
import { PROPS_CORTINA, colorCortina } from '../../theme/cortina';
import { estadoDesdeMenu } from '../../utils/navegacion';
import { URL_PRIVACIDAD } from '../../config/api';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthContext } from '../../context/AuthContext';
import { SideMenuFooter } from './SideMenuFooter';
import { SideMenuHeader } from './SideMenuHeader';
import { MenuItem } from './MenuItem';
import { AccordotionItem } from './AccordotionItem';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { useAvisos } from '../../hooks/useAvisos';
import { CapaTutorial } from '../tutorial/CapaTutorial';
import { desplazamientoParaVer } from '../../utils/tutorial/desplazarLista';
import { ObjetivoTutorial } from '../tutorial/ObjetivoTutorial';
import { ESCENAS } from '../../utils/tutorial/pasos';

const DRAWER_WIDTH = 300;
const URL_SITIO_WEB = 'https://melodika.app';
const RELLENO_LISTA = 5; // Espacio arriba de la primera opción
const PLAZO_CIERRE_MS = 600; // Por si iPhone no avisa que el menú terminó de cerrarse

// El menú se dibuja dentro de un Modal: así queda por encima de cualquier pantalla
// y tocar en cualquier lugar fuera del panel lo cierra.
// Durante el tutorial de bienvenida, los cartelitos del menú se dibujan acá adentro (si no, el Modal los taparía).
export function SideMenu({ visible, onClose }) {
  const { logout, perfil } = useContext(AuthContext);
  const { mostrarAlerta } = useAvisos();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const anchoTotal = DRAWER_WIDTH + insets.left;

  const slideAnim = useRef(new Animated.Value(-anchoTotal)).current;
  const fondoAnim = useRef(new Animated.Value(0)).current;
  const [isRendering, setIsRendering] = useState(false);

  // Lo que hay que hacer recién con el menú cerrado del todo (abrir otra ventana). iPhone no puede abrir una
  // ventana mientras otra se cierra: la nueva no aparece y la pantalla queda sin responder a los toques
  const alTerminarDeCerrar = useRef(null);
  const plazoCierre = useRef(null);
  const menuCerrado = () => {
    clearTimeout(plazoCierre.current);
    const accion = alTerminarDeCerrar.current;
    alTerminarDeCerrar.current = null;
    accion?.();
  };
  useEffect(() => () => clearTimeout(plazoCierre.current), []);

  const { paso, repasar, pedirSalir, avisarMovimiento, versionObjetivos } = useTutorial();
  const enTutorial = paso?.escena === ESCENAS.MENU;
  const scrollRef = useRef(null);
  const posiciones = useRef({}); // id del objetivo → { x, y, ancho, alto } dentro de la lista
  const altoLista = useRef(0);
  const origenLista = useRef(null); // Dónde empieza la lista dentro del cajón: { x, y }
  const altoContenido = useRef(Infinity);
  const cabecera = useRef(null); // Dónde está la cabecera (foto y nombre) dentro del cajón: no se desplaza con la lista
  // Hasta dónde está (o va) desplazada la lista. Durante el tutorial la lista no se puede mover con el dedo:
  // solo la mueve el tutorial, así que este número es exacto
  const destinoLista = useRef(0);
  // Para saber dónde está cada opción que ilumina el tutorial
  const objetivo = (id) => ({
    id,
    onLayout: (e) => {
      const { x, y, width, height } = e.nativeEvent.layout;
      posiciones.current[id] = { x, y, ancho: width, alto: height };
    },
  });

  // Durante el tutorial, los acordeones van cerrados (así cada opción está siempre en el mismo lugar), salvo
  // "Mis avances" mientras se explica: se abre para mostrar lo que tiene adentro
  const objetivoDelPaso = enTutorial ? paso.objetivo : null;
  useEffect(() => {
    if (enTutorial) setSeccionAbierta(objetivoDelPaso === 'menuAvances' ? 'Avances' : null);
  }, [enTutorial, objetivoDelPaso]);

  // Si la opción que se explica no se ve entera, la lista se mueve suave lo justo
  useEffect(() => {
    if (!enTutorial) return;
    const opcion = posiciones.current[paso.objetivo];
    if (!opcion || !altoLista.current) return;
    const y = desplazamientoParaVer({
      opcion, altoLista: altoLista.current, actual: destinoLista.current, altoContenido: altoContenido.current,
    });
    if (y === null) return;
    destinoLista.current = y;
    scrollRef.current?.scrollTo({ y, animated: true });
  }, [enTutorial, paso, versionObjetivos]);

  // Dónde queda la opción que ilumina el tutorial (respecto de la capa, que cubre el Modal), ya con el menú
  // abierto y la lista donde va a quedar. Se calcula en vez de medirse: medir mientras el menú entra o la
  // lista baja da valores que cambian y el hueco iría a los saltos. Así va directo, de opción en opción,
  // al mismo tiempo que la lista se mueve
  const ubicarObjetivo = useCallback((id) => {
    if (id === 'menuPerfil') return cabecera.current;
    const opcion = posiciones.current[id];
    const origen = origenLista.current;
    if (!opcion || !origen) return null;
    return { x: origen.x + opcion.x, y: origen.y + RELLENO_LISTA + opcion.y - destinoLista.current, ancho: opcion.ancho, alto: opcion.alto };
  }, []);

  useEffect(() => {
    if (visible) {
      clearTimeout(plazoCierre.current);
      alTerminarDeCerrar.current = null;
      setSeccionAbierta(seccionDe(pantallaActual)); // al abrir, el menú se reinicia
      destinoLista.current = 0; // La lista se vuelve a armar desde arriba
      setIsRendering(true);
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(fondoAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start(({ finished }) => {
        if (finished) avisarMovimiento(); // El tutorial vuelve a medir, ya con el menú quieto
      });
    } else if (isRendering) {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -anchoTotal, duration: 220, useNativeDriver: true }),
        Animated.timing(fondoAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start(({ finished }) => {
        // Si se volvió a abrir mientras se cerraba, la animación quedó cortada: no se desmonta
        if (!finished) return;
        setIsRendering(false);
        // En iPhone la ventana tarda un instante más en irse: avisa con `onDismiss`
        if (Platform.OS === 'ios') plazoCierre.current = setTimeout(menuCerrado, PLAZO_CIERRE_MS);
        else menuCerrado();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const pantallaActual = route?.name;

  // Solo un acordeón abierto a la vez
  const seccionDe = (pantalla) => {
    if (['Logros', 'Progreso', 'Ranking'].includes(pantalla)) return 'Avances';
    if (['Solicitudes', 'Feedback', 'Grupos', 'GrupoChat'].includes(pantalla)) return 'Comunidad';
    if (['PreguntasFrecuentes', 'UsoMicrofono', 'ReportarError', 'Contacto'].includes(pantalla)) return 'Soporte';
    return null;
  };
  const [seccionAbierta, setSeccionAbierta] = useState(() => seccionDe(pantallaActual));
  const acordeon = (nombre) => ({
    open: seccionAbierta === nombre,
    onToggle: (abrir) => setSeccionAbierta(abrir ? nombre : null),
  });

  // Navega y cierra el menú. Si ya estamos en esa pantalla, solo cierra.
  const irA = (pantalla, params) => {
    onClose();
    // Desde el menú, "atrás" siempre lleva a Inicio (ver utils/navegacion.js)
    if (pantalla !== pantallaActual) navigation.reset(estadoDesdeMenu(navigation.getState().routes, pantalla, params));
  };

  const abrirEnElNavegador = (url) => {
    onClose();
    Linking.openURL(url).catch(() => {});
  };

  // Vuelve a mostrar el tutorial de bienvenida, que arranca en Inicio
  const verTutorial = () => {
    onClose();
    repasar();
    if (pantallaActual !== 'Home') navigation.reset(estadoDesdeMenu(navigation.getState().routes, 'Home'));
  };

  // "Atrás" de Android: durante el tutorial pregunta si salir de él
  const alPedirCerrar = () => {
    if (enTutorial) pedirSalir();
    else onClose();
  };

  const handleLogout = async () => {
    onClose();
    await logout();
  };

  // Pregunta antes de salir del perfil (la pregunta aparece con el menú ya cerrado)
  const handleCambiarPerfil = () => {
    alTerminarDeCerrar.current = () => mostrarAlerta('¿Cambiar de perfil?', 'Vas a volver a la lista de perfiles para elegir otro.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cambiar', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'SelectUser' }] }) },
    ]);
    onClose();
  };

  return (
    <Modal
      visible={isRendering}
      {...PROPS_CORTINA}
      animationType="none"
      onRequestClose={alPedirCerrar}
      onDismiss={menuCerrado}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={StyleSheet.absoluteFill}>
        {/* Fondo oscuro: tocarlo cierra el menú */}
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: fondoAnim }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Cerrar menú" />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawer,
            { width: anchoTotal, paddingLeft: insets.left, transform: [{ translateX: slideAnim }] },
          ]}
        >
          {/* La cabecera está fuera de la lista: se ubica aparte para el tutorial */}
          <ObjetivoTutorial
            id="menuPerfil"
            onLayout={(e) => {
              const { x, y, width, height } = e.nativeEvent.layout;
              cabecera.current = { x, y, ancho: width, alto: height };
            }}
          >
            <SideMenuHeader perfil={perfil} onPress={() => irA('MiPerfil')} />
          </ObjetivoTutorial>

          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
            contentContainerStyle={{ paddingBottom: insets.bottom + 10 }}
            scrollEnabled={!enTutorial}
            onLayout={(e) => {
              const { x, y, height } = e.nativeEvent.layout;
              altoLista.current = height;
              origenLista.current = { x, y };
            }}
            onScroll={(e) => { if (!enTutorial) destinoLista.current = e.nativeEvent.contentOffset.y; }}
            onContentSizeChange={(_, alto) => { altoContenido.current = alto; }}
            scrollEventThrottle={16}
          >

            <ObjetivoTutorial {...objetivo('menuInicio')}>
              <MenuItem title="Inicio" icon="casa" isActive={pantallaActual === 'Home'} onPress={() => irA('Home')} />
            </ObjetivoTutorial>

            <ObjetivoTutorial {...objetivo('menuCursos')}>
              <MenuItem
                title="Cursos"
                icon="guitarra"
                isActive={pantallaActual === 'Cursos' || pantallaActual === 'Leccion'}
                onPress={() => irA('Cursos')}
              />
            </ObjetivoTutorial>

            <ObjetivoTutorial {...objetivo('menuAvances')}>
              <AccordotionItem title="Mis avances" icon="trofeo" {...acordeon('Avances')}>
                <MenuItem secundario title="Logros y recompensas" icon="trofeo" isActive={pantallaActual === 'Logros'} onPress={() => irA('Logros')} />
                <MenuItem secundario title="Progreso" icon="barras" isActive={pantallaActual === 'Progreso'} onPress={() => irA('Progreso')} />
                <MenuItem secundario title="Ranking" icon="medalla1" isActive={pantallaActual === 'Ranking'} onPress={() => irA('Ranking')} />
              </AccordotionItem>
            </ObjetivoTutorial>

            <ObjetivoTutorial {...objetivo('menuCanciones')}>
              <MenuItem
                title="Canciones"
                icon="partitura"
                isActive={pantallaActual === 'Canciones' || pantallaActual === 'Cancion'}
                onPress={() => irA('Canciones')}
              />
            </ObjetivoTutorial>

            <ObjetivoTutorial {...objetivo('menuAfinador')}>
              <MenuItem title="Afinador" icon="notas" isActive={pantallaActual === 'Afinador'} onPress={() => irA('Afinador')} />
            </ObjetivoTutorial>

            <ObjetivoTutorial {...objetivo('menuComunidad')}>
              <AccordotionItem title="Comunidad" icon="amigos" {...acordeon('Comunidad')}>
                <MenuItem secundario title="Solicitudes y amigos" icon="saludo" isActive={pantallaActual === 'Solicitudes'} onPress={() => irA('Solicitudes')} />
                <MenuItem secundario title="Dar feedback" icon="chat" isActive={pantallaActual === 'Feedback'} onPress={() => irA('Feedback')} />
                <MenuItem secundario title="Grupos" icon="union" isActive={pantallaActual === 'Grupos' || pantallaActual === 'GrupoChat'} onPress={() => irA('Grupos')} />
              </AccordotionItem>
            </ObjetivoTutorial>

            <ObjetivoTutorial {...objetivo('menuSoporte')}>
              <AccordotionItem title="Soporte" icon="soporte" {...acordeon('Soporte')}>
                <MenuItem
                  secundario
                  title="Preguntas frecuentes"
                  icon="pregunta"
                  isActive={pantallaActual === 'PreguntasFrecuentes'}
                  onPress={() => irA('PreguntasFrecuentes')}
                />
                <MenuItem secundario title="Ver el tutorial" icon="play" onPress={verTutorial} />
                <MenuItem secundario title="Uso del micrófono" icon="microfono" isActive={pantallaActual === 'UsoMicrofono'} onPress={() => irA('UsoMicrofono')} />
                <MenuItem secundario title="Reportar errores" icon="insecto" isActive={pantallaActual === 'ReportarError'} onPress={() => irA('ReportarError')} />
                <MenuItem secundario title="Contacto" icon="sobre" isActive={pantallaActual === 'Contacto'} onPress={() => irA('Contacto')} />
                <MenuItem secundario title="Sitio web" icon="globo" onPress={() => abrirEnElNavegador(URL_SITIO_WEB)} />
                <MenuItem secundario title="Política de privacidad" icon="candado" onPress={() => abrirEnElNavegador(URL_PRIVACIDAD)} />
              </AccordotionItem>
            </ObjetivoTutorial>

            <View style={{ height: 10 }} />

            <SideMenuFooter
              onCambiarPerfil={handleCambiarPerfil}
              onLogout={handleLogout}
            />

          </ScrollView>
        </Animated.View>

        <CapaTutorial escena={ESCENAS.MENU} ubicar={ubicarObjetivo} alCostadoDe={anchoTotal} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: colorCortina('rgba(0, 0, 0, 0.6)') },
  drawer: {
    position: 'absolute', top: 0, bottom: 0, left: 0,
    backgroundColor: '#3E3876', // Fondo Deep Dark Figma
    borderRightWidth: 1, borderRightColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000', shadowOffset: { width: 4, height: 0 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 16,
  },
  scroll: { flex: 1, paddingTop: RELLENO_LISTA },
});
