// Archivo: src/components/tutorial/CapaTutorial.js
// La capa oscura del tutorial con un "hueco" sobre lo que se explica y el cartelito al lado.
// Se pone al final de la pantalla (o adentro del Modal del menú) y solo aparece en los pasos de su `escena`.
//
// La zona oscura rodea un hueco: en los pasos que piden tocar algo, en el hueco no hay nada que frene el
// toque y llega a ese botón de verdad (una manito lo señala). En los demás pasos el hueco también se tapa
// (con algo transparente) y se sigue con "Siguiente".
// Al pasar de un paso a otro la pantalla nunca se aclara: el hueco se desliza de un objetivo al siguiente
// (después de un paso sin oscuro, aparece de una).
// Si lo que se quiere iluminar no aparece (falló la carga, no hay clase actual), todo queda oscuro y el
// cartelito va al centro; los pasos con `omitirSiFalta` se saltean. En los pasos `sinOscuro` no se tapa nada y el cartelito va a una esquina.
// `ubicar(objetivoId)` (opcional) da dónde queda el objetivo respecto de la capa, sin medir: el menú lateral lo
// calcula para que el hueco vaya directo a su lugar mientras el menú entra o la lista se desplaza.
// `alCostadoDe` (opcional): el cartelito va siempre en el mismo lugar, a la derecha de esa x (el menú lateral pasa
// su borde, así el cartelito no salta de un lado a otro entre opción y opción).
//
// Las vistas que frenan toques (FRENA_TOQUES) se quedan con el toque: si no, en Android una vista transparente
// se puede "aplanar" (desaparece y el toque pasa a lo de abajo). La capa va con elevación alta porque en Android
// lo que tiene sombra (el cajón del menú, las tarjetas) recibe los toques antes que lo que no la tiene.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CartelitoTutorial, ANCHO_CARTELITO, ANCHO_MINIMO_CARTELITO } from './CartelitoTutorial';
import { ManitoTutorial } from './ManitoTutorial';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { TIPOS_PASO } from '../../utils/tutorial/pasos';
import { agrandarHueco, enZonaSegura, posicionAlCostado, posicionCartelito, posicionEnEsquina } from '../../utils/tutorial/posicionCartelito';
import { caminoConHueco, interpolarHueco } from '../../utils/tutorial/hueco';
import { COLORES } from '../../theme/colores';

const MIDIENDO = 'midiendo';
// Se mide varias veces: las listas se acomodan (y a veces se desplazan) un rato después de aparecer
const MOMENTOS_MEDICION_MS = [0, 100, 250, 500, 900];
const PLAZO_OBJETIVO_MS = 1500; // Sin objetivo después de esto, el cartelito va al centro
const ALTO_ESTIMADO_CARTELITO = 140; // Hasta que se mide el de verdad
const DURACION_CORTINA_MS = 300; // Lo que tarda en irse lo oscuro cuando el tutorial pasa a otra capa
const DURACION_DESLIZAR_MS = 200; // Lo que tarda el hueco en ir de un objetivo al siguiente
const COLOR_OSCURO = 'rgba(8, 6, 28, 0.72)';
const RADIO_HUECO = 12; // El mismo en el marco amarillo y en el recorte de lo oscuro, así coinciden

// El hueco animado: `tramo` dice de dónde a dónde va y `progreso` (de 0 a 1) cuánto avanzó. Lo oscuro escucha
// `progreso` y se redibuja (posición y tamaño no se pueden animar en el hilo nativo).
function useHuecoAnimado() {
  const progreso = useRef(new Animated.Value(1)).current;
  const tramo = useRef({ desde: null, hacia: null });
  const ultimoAvance = useRef(1);
  useEffect(() => {
    const id = progreso.addListener(({ value }) => { ultimoAvance.current = value; });
    return () => progreso.removeListener(id);
  }, [progreso]);

  const mover = (hueco, deslizar) => {
    progreso.stopAnimation();
    const t = tramo.current;
    // Si estaba a mitad de un deslizamiento, sigue desde donde quedó
    const actual = t.hacia ? interpolarHueco(t.desde, t.hacia, ultimoAvance.current) : null;
    tramo.current = { desde: deslizar && actual ? actual : hueco, hacia: hueco };
    progreso.setValue(0);
    if (deslizar) Animated.timing(progreso, { toValue: 1, duration: DURACION_DESLIZAR_MS, useNativeDriver: false }).start();
    else progreso.setValue(1);
  };
  return { animacion: { progreso, tramo }, mover };
}

export function CapaTutorial({ escena, ubicar, alCostadoDe }) {
  const { paso, numero, versionObjetivos, buscarObjetivo, avanzar, omitir, pedirSalir, confirmandoSalida } = useTutorial();
  const insets = useSafeAreaInsets();
  const activo = paso?.tipo === TIPOS_PASO.CARTELITO && paso.escena === escena;
  const sinOscuro = activo && paso.sinOscuro;

  const capaRef = useRef(null);
  const [pantalla, setPantalla] = useState(null); // Tamaño de la capa
  // La medida es de un paso: al pasar al siguiente, se vuelve a medir desde cero
  const [medida, setMedida] = useState({ pasoId: null, hueco: MIDIENDO });
  const [altoCartelito, setAltoCartelito] = useState(ALTO_ESTIMADO_CARTELITO);
  // Hay un hueco dibujado (de este paso o del anterior, mientras se mide el nuevo)
  const [hayHueco, setHayHueco] = useState(false);
  const hayHuecoRef = useRef(false); // El mismo dato, para decidir si se desliza sin esperar un render
  const ultimoMovido = useRef(null); // El último hueco al que se movió (para no repetir la animación)
  const mostrarHueco = (valor) => {
    hayHuecoRef.current = valor;
    if (!valor) ultimoMovido.current = null;
    setHayHueco(valor);
  };
  const { animacion, mover } = useHuecoAnimado();
  const pasoId = activo ? paso.id : null;
  // Si el objetivo de este paso ya se midió (para el plazo, que se mira un rato después)
  const medidaRef = useRef({ hecha: false });
  medidaRef.current = { hecha: medida.pasoId === pasoId && !!medida.hueco && medida.hueco !== MIDIENDO };
  const medirObjetivo = activo && !sinOscuro;

  // Con `ubicar` el hueco se sabe en el mismo momento en que cambia el paso, sin esperar a medir: así el
  // cartelito no desaparece ni un instante
  const ubicado = ubicar && medirObjetivo && pantalla ? ubicar(paso.objetivo) : null;
  const hueco = (ubicado && agrandarHueco(ubicado, pantalla)) || (medida.pasoId === pasoId ? medida.hueco : MIDIENDO);
  const cortina = useCortinaDeSalida(activo, !!paso && paso.tipo !== TIPOS_PASO.FIN);

  // Si el paso anterior era sin oscuro, mientras se mide el nuevo no se oscurece: oscuro y hueco aparecen juntos
  const veniaSinOscuro = useRef(false);
  useEffect(() => {
    if (activo) veniaSinOscuro.current = sinOscuro;
  }, [activo, sinOscuro, pasoId]);

  useEffect(() => {
    // Sin capa o sin oscuro se olvida el hueco: el próximo aparece de una, sin deslizarse
    if (!activo || sinOscuro) mostrarHueco(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, sinOscuro]);

  // Si el objetivo no aparece a tiempo, el cartelito va al centro
  useEffect(() => {
    if (!pasoId || !medirObjetivo) return undefined;
    const plazo = setTimeout(() => {
      if (paso.omitirSiFalta && !medidaRef.current.hecha) omitir();
      else setMedida((m) => (m.pasoId === pasoId ? m : { pasoId, hueco: null }));
    }, PLAZO_OBJETIVO_MS);
    return () => clearTimeout(plazo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pasoId, medirObjetivo]);

  useEffect(() => {
    if (hueco === null) mostrarHueco(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hueco]);

  // Posición del objetivo respecto de la capa (las dos se miden en la ventana y se restan)
  useEffect(() => {
    if (!pasoId || !medirObjetivo || !pantalla) return undefined;
    let cancelado = false;
    const guardar = (rect) => {
      if (cancelado) return;
      const nuevo = agrandarHueco(rect, pantalla);
      setMedida((m) => {
        const anterior = m.pasoId === pasoId ? m.hueco : null;
        if (anterior && anterior !== MIDIENDO && mismoHueco(anterior, nuevo)) return m;
        return { pasoId, hueco: nuevo };
      });
    };
    const medir = () => {
      if (ubicar) {
        const rect = ubicar(paso.objetivo);
        if (rect) guardar(rect);
        return;
      }
      const capa = capaRef.current;
      const objetivo = buscarObjetivo(paso.objetivo);
      if (!capa || !objetivo) return;
      capa.measureInWindow((cx, cy) => {
        objetivo.measureInWindow((x, y, ancho, alto) => {
          if (cancelado || !ancho || !alto) return;
          guardar({ x: x - cx, y: y - cy, ancho, alto });
        });
      });
    };
    const tiempos = MOMENTOS_MEDICION_MS.map((ms) => setTimeout(medir, ms));
    return () => {
      cancelado = true;
      tiempos.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pasoId, medirObjetivo, pantalla, versionObjetivos, buscarObjetivo, ubicar]);

  // Cada medida nueva mueve el hueco: deslizándose si ya había uno, o directo si es el primero
  useEffect(() => {
    if (!hueco || hueco === MIDIENDO) return;
    if (ultimoMovido.current && mismoHueco(ultimoMovido.current, hueco)) return;
    ultimoMovido.current = hueco;
    mover(hueco, hayHuecoRef.current);
    mostrarHueco(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hueco]);

  if (!activo) {
    return cortina ? (
      <Animated.View {...FRENA_TOQUES} style={[StyleSheet.absoluteFill, styles.capa, styles.oscuro, { opacity: cortina }]} />
    ) : null;
  }

  const alAcomodarse = (e) => {
    const { width, height } = e.nativeEvent.layout;
    setPantalla((p) => (p?.ancho === width && p?.alto === height ? p : { ancho: width, alto: height }));
  };

  const medidaCartelito = { ancho: ANCHO_CARTELITO, alto: altoCartelito };
  // El cartelito se ubica adentro de la zona segura: nunca debajo de la isla dinámica, la cámara o la barrita de abajo
  const zonaSegura = { izq: insets.left, der: insets.right, arriba: insets.top, abajo: insets.bottom };
  let posicion = null;
  if (pantalla && sinOscuro) posicion = enZonaSegura(posicionEnEsquina, { pantalla, cartelito: medidaCartelito }, zonaSegura);
  else if (pantalla && alCostadoDe != null && hueco !== MIDIENDO) posicion = enZonaSegura(posicionAlCostado, { hueco, pantalla, cartelito: medidaCartelito, borde: alCostadoDe }, zonaSegura);
  else if (pantalla && hueco !== MIDIENDO) posicion = enZonaSegura(posicionCartelito, { hueco, pantalla, cartelito: medidaCartelito, anchoMinimo: ANCHO_MINIMO_CARTELITO }, zonaSegura);

  const medido = hueco && hueco !== MIDIENDO;
  // El hueco deja pasar los toques solo cuando ya está en su lugar y el paso pide tocarlo
  // Mientras pregunta "¿Salir del tutorial?", lo de abajo no responde (que no avance sin querer)
  const huecoTocable = medido && paso.esperaToque && !confirmandoSalida;

  return (
    <View ref={capaRef} collapsable={false} style={[StyleSheet.absoluteFill, styles.capa]} pointerEvents="box-none" onLayout={alAcomodarse}>
      {sinOscuro
        ? (!paso.esperaToque || confirmandoSalida) && <View {...FRENA_TOQUES} style={StyleSheet.absoluteFill} />
        : hayHueco && hueco !== null
          ? <ZonaOscura animacion={animacion} pantalla={pantalla} hueco={huecoTocable ? hueco : null} />
          : <View {...FRENA_TOQUES} style={[StyleSheet.absoluteFill, !(hueco === MIDIENDO && veniaSinOscuro.current) && styles.oscuro]} />}
      {huecoTocable && pantalla && <ManitoTutorial key={pasoId} hueco={hueco} pantalla={pantalla} />}
      {posicion && (
        <CartelitoTutorial
          paso={paso}
          numero={numero}
          posicion={posicion}
          onSiguiente={avanzar}
          confirmandoSalida={confirmandoSalida}
          onSaltear={pedirSalir}
          onMedir={({ alto }) => setAltoCartelito((a) => (Math.abs(a - alto) < 1 ? a : alto))}
        />
      )}
    </View>
  );
}

// Cuando el tutorial sigue en otra capa (ej. de Inicio al menú lateral, que tarda un instante en aparecer), lo
// oscuro se queda y se desvanece de a poco, para que la pantalla no se aclare de golpe en el medio.
// Devuelve la opacidad animada de esa cortina, o null si no hay que mostrarla.
function useCortinaDeSalida(activo, sigueElTutorial) {
  const [visible, setVisible] = useState(false);
  const opacidad = useRef(new Animated.Value(1)).current;
  const antes = useRef(activo);
  useEffect(() => {
    const salio = antes.current && !activo && sigueElTutorial;
    antes.current = activo;
    if (!salio) {
      setVisible(false);
      return undefined;
    }
    opacidad.setValue(1);
    setVisible(true);
    const animacion = Animated.timing(opacidad, { toValue: 0, duration: DURACION_CORTINA_MS, useNativeDriver: true });
    animacion.start(({ finished }) => {
      if (finished) setVisible(false);
    });
    return () => animacion.stop();
  }, [activo, sigueElTutorial, opacidad]);
  return visible ? opacidad : null;
}

// Lo oscuro alrededor del hueco, con el marco amarillo. Lo oscuro es un solo dibujo (SVG) de la pantalla con el
// hueco recortado con esquinas redondeadas: antes eran cuatro rectángulos, y en Android se veían rayas de luz
// entre ellos mientras se movían (y una vista gigante con borde redondeado no se dibuja bien en iOS).
// El marco es una vista con el mismo tamaño y redondeo que el recorte, así coinciden justo.
// Lo oscuro no frena los toques: eso lo hacen vistas transparentes quietas. Con `hueco` (el paso pide tocar lo
// iluminado), tapan solo alrededor de él; sin `hueco`, tapan toda la pantalla.
function ZonaOscura({ animacion, pantalla, hueco }) {
  const { progreso, tramo } = animacion;
  const [actual, setActual] = useState(() => tramo.current.hacia);
  useEffect(() => {
    const id = progreso.addListener(({ value }) => setActual(interpolarHueco(tramo.current.desde, tramo.current.hacia, value)));
    return () => progreso.removeListener(id);
  }, [progreso, tramo]);
  if (!pantalla || !actual) return <View {...FRENA_TOQUES} style={[StyleSheet.absoluteFill, styles.oscuro]} />;

  return (
    <>
      <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width={pantalla.ancho} height={pantalla.alto}>
        <Path d={caminoConHueco(pantalla, actual, RADIO_HUECO)} fill={COLOR_OSCURO} fillRule="evenodd" />
      </Svg>
      <View pointerEvents="none" style={[styles.absoluto, styles.marco, { left: actual.x, top: actual.y, width: actual.ancho, height: actual.alto }]} />
      {hueco ? (
        <>
          <View {...FRENA_TOQUES} style={[styles.absoluto, { left: 0, right: 0, top: 0, height: hueco.y }]} />
          <View {...FRENA_TOQUES} style={[styles.absoluto, { left: 0, right: 0, top: hueco.y + hueco.alto, bottom: 0 }]} />
          <View {...FRENA_TOQUES} style={[styles.absoluto, { left: 0, width: hueco.x, top: hueco.y, height: hueco.alto }]} />
          <View {...FRENA_TOQUES} style={[styles.absoluto, { left: hueco.x + hueco.ancho, right: 0, top: hueco.y, height: hueco.alto }]} />
        </>
      ) : <View {...FRENA_TOQUES} style={StyleSheet.absoluteFill} />}
    </>
  );
}

const FRENA_TOQUES = { collapsable: false, onStartShouldSetResponder: () => true };
const TOLERANCIA_PX = 1;
function mismoHueco(a, b) {
  return ['x', 'y', 'ancho', 'alto'].every((k) => Math.abs(a[k] - b[k]) < TOLERANCIA_PX);
}

const styles = StyleSheet.create({
  capa: { zIndex: 100, elevation: 100 }, // Por encima del menú de pausa de las clases y de todo lo que tiene sombra
  absoluto: { position: 'absolute' },
  oscuro: { backgroundColor: COLOR_OSCURO },
  marco: { borderRadius: RADIO_HUECO, borderWidth: 2, borderColor: COLORES.amarillo },
});
