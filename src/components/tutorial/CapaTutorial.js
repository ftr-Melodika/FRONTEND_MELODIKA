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
//
// Las vistas que frenan toques (FRENA_TOQUES) se quedan con el toque: si no, en Android una vista transparente
// se puede "aplanar" (desaparece y el toque pasa a lo de abajo). La capa va con elevación alta porque en Android
// lo que tiene sombra (el cajón del menú, las tarjetas) recibe los toques antes que lo que no la tiene.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { CartelitoTutorial, ANCHO_CARTELITO } from './CartelitoTutorial';
import { ManitoTutorial } from './ManitoTutorial';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { TIPOS_PASO } from '../../utils/tutorial/pasos';
import { agrandarHueco, posicionCartelito, posicionEnEsquina } from '../../utils/tutorial/posicionCartelito';
import { COLORES } from '../../theme/colores';

const MIDIENDO = 'midiendo';
// Se mide varias veces: las listas se acomodan (y a veces se desplazan) un rato después de aparecer
const MOMENTOS_MEDICION_MS = [0, 150, 300, 500, 800, 1200];
const PLAZO_OBJETIVO_MS = 1500; // Sin objetivo después de esto, el cartelito va al centro
const ALTO_ESTIMADO_CARTELITO = 140; // Hasta que se mide el de verdad
const DURACION_CORTINA_MS = 300; // Lo que tarda en irse lo oscuro cuando el tutorial pasa a otra capa
const DURACION_DESLIZAR_MS = 250; // Lo que tarda el hueco en ir de un objetivo al siguiente
const COLOR_OSCURO = 'rgba(8, 6, 28, 0.72)';
const RADIO_HUECO = 12;
const BORDE_OSCURO = 3000; // Más que cualquier pantalla: el borde de la zona oscura la cubre entera

// Los 4 números del hueco, animados (posición y tamaño no se pueden animar en el hilo nativo)
function useHuecoAnimado() {
  const valores = useRef({ x: new Animated.Value(0), y: new Animated.Value(0), ancho: new Animated.Value(0), alto: new Animated.Value(0) }).current;
  const mover = (hueco, deslizar) => {
    if (!deslizar) {
      Object.keys(valores).forEach((k) => valores[k].setValue(hueco[k]));
      return;
    }
    Animated.parallel(Object.keys(valores).map((k) =>
      Animated.timing(valores[k], { toValue: hueco[k], duration: DURACION_DESLIZAR_MS, useNativeDriver: false }),
    )).start();
  };
  return { valores, mover };
}

export function CapaTutorial({ escena, ubicar }) {
  const { paso, numero, versionObjetivos, buscarObjetivo, avanzar, omitir, terminar } = useTutorial();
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
  const { valores, mover } = useHuecoAnimado();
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
  let posicion = null;
  if (pantalla && sinOscuro) posicion = posicionEnEsquina({ pantalla, cartelito: medidaCartelito });
  else if (pantalla && hueco !== MIDIENDO) posicion = posicionCartelito({ hueco, pantalla, cartelito: medidaCartelito });

  const medido = hueco && hueco !== MIDIENDO;
  // El hueco deja pasar los toques solo cuando ya está en su lugar y el paso pide tocarlo
  const huecoTocable = medido && paso.esperaToque;

  return (
    <View ref={capaRef} collapsable={false} style={[StyleSheet.absoluteFill, styles.capa]} pointerEvents="box-none" onLayout={alAcomodarse}>
      {sinOscuro
        ? !paso.esperaToque && <View {...FRENA_TOQUES} style={StyleSheet.absoluteFill} />
        : hayHueco && hueco !== null
          ? <ZonaOscura valores={valores} hueco={huecoTocable ? hueco : null} />
          : <View {...FRENA_TOQUES} style={[StyleSheet.absoluteFill, !(hueco === MIDIENDO && veniaSinOscuro.current) && styles.oscuro]} />}
      {huecoTocable && pantalla && <ManitoTutorial key={pasoId} hueco={hueco} pantalla={pantalla} />}
      {posicion && (
        <CartelitoTutorial
          paso={paso}
          numero={numero}
          posicion={posicion}
          onSiguiente={avanzar}
          onSaltear={terminar}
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

// Lo oscuro alrededor del hueco, con el marco amarillo. Es una sola vista con un borde enorme (el borde es lo
// oscuro y el centro, el hueco): al moverse queda todo en una pieza, sin rendijas que se aclaren. Su radio es
// el del borde más el del marco: así las esquinas de adentro quedan redondeadas igual que el marco.
// Lo oscuro no frena los toques: eso lo hacen vistas transparentes quietas. Con `hueco` (el paso pide tocar lo
// iluminado), tapan solo alrededor de él; sin `hueco`, tapan toda la pantalla.
function ZonaOscura({ valores, hueco }) {
  const { x, y, ancho, alto } = valores;
  const enElHueco = { left: x, top: y, width: ancho, height: alto };
  const oscuro = {
    left: Animated.add(x, -BORDE_OSCURO),
    top: Animated.add(y, -BORDE_OSCURO),
    width: Animated.add(ancho, 2 * BORDE_OSCURO),
    height: Animated.add(alto, 2 * BORDE_OSCURO),
  };
  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.absoluto, styles.bordeOscuro, oscuro]} />
      <Animated.View pointerEvents="none" style={[styles.absoluto, styles.marco, enElHueco]} />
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
  bordeOscuro: { borderWidth: BORDE_OSCURO, borderColor: COLOR_OSCURO, borderRadius: BORDE_OSCURO + RADIO_HUECO },
  marco: { borderRadius: RADIO_HUECO, borderWidth: 2, borderColor: COLORES.amarillo },
});
