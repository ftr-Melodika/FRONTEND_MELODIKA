// Archivo: src/components/tutorial/CapaTutorial.js
// La capa oscura del tutorial con un "hueco" sobre lo que se explica y el cartelito al lado.
// Se pone al final de la pantalla (o adentro del Modal del menú) y solo aparece en los pasos de su `escena`.
//
// La zona oscura son 4 rectángulos alrededor del hueco: en el hueco no hay nada encima, así que en
// los pasos que piden tocar algo el toque llega a ese botón de verdad. En los demás pasos el hueco
// también se tapa (con algo transparente) y se sigue con "Siguiente".
// Si lo que se quiere iluminar no aparece (falló la carga, no hay clase actual), el cartelito va al centro.
// `lista` en false demora la medición (ej. mientras el menú lateral se desliza para entrar).
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CartelitoTutorial, ANCHO_CARTELITO } from './CartelitoTutorial';
import { useTutorial } from '../../hooks/tutorial/useTutorial';
import { TIPOS_PASO } from '../../utils/tutorial/pasos';
import { agrandarHueco, posicionCartelito } from '../../utils/tutorial/posicionCartelito';
import { COLORES } from '../../theme/colores';

const MIDIENDO = 'midiendo';
// Se mide varias veces: las listas se acomodan (y a veces se desplazan) un rato después de aparecer
const MOMENTOS_MEDICION_MS = [0, 200, 500, 900];
const PLAZO_OBJETIVO_MS = 1500; // Sin objetivo después de esto, el cartelito va al centro
const ALTO_ESTIMADO_CARTELITO = 140; // Hasta que se mide el de verdad
const COLOR_OSCURO = 'rgba(8, 6, 28, 0.72)';
const RADIO_HUECO = 12;

export function CapaTutorial({ escena, lista = true }) {
  const { paso, numero, versionObjetivos, buscarObjetivo, avanzar, terminar } = useTutorial();
  const activo = paso?.tipo === TIPOS_PASO.CARTELITO && paso.escena === escena;

  const capaRef = useRef(null);
  const [pantalla, setPantalla] = useState(null); // Tamaño de la capa
  // La medida es de un paso: al pasar al siguiente, se vuelve a medir desde cero
  const [medida, setMedida] = useState({ pasoId: null, hueco: MIDIENDO });
  const [altoCartelito, setAltoCartelito] = useState(ALTO_ESTIMADO_CARTELITO);
  const pasoId = activo ? paso.id : null;

  const hueco = medida.pasoId === pasoId ? medida.hueco : MIDIENDO;

  // Si el objetivo no aparece a tiempo, el cartelito va al centro
  useEffect(() => {
    if (!pasoId) return undefined;
    const plazo = setTimeout(() => {
      setMedida((m) => (m.pasoId === pasoId ? m : { pasoId, hueco: null }));
    }, PLAZO_OBJETIVO_MS);
    return () => clearTimeout(plazo);
  }, [pasoId]);

  // Posición del objetivo respecto de la capa (las dos se miden en la ventana y se restan)
  useEffect(() => {
    if (!pasoId || !pantalla || !lista) return undefined;
    let cancelado = false;
    const medir = () => {
      const capa = capaRef.current;
      const objetivo = buscarObjetivo(paso.objetivo);
      if (!capa || !objetivo) return;
      capa.measureInWindow((cx, cy) => {
        objetivo.measureInWindow((x, y, ancho, alto) => {
          if (cancelado || !ancho || !alto) return;
          setMedida({ pasoId, hueco: agrandarHueco({ x: x - cx, y: y - cy, ancho, alto }, pantalla) });
        });
      });
    };
    const tiempos = MOMENTOS_MEDICION_MS.map((ms) => setTimeout(medir, ms));
    return () => {
      cancelado = true;
      tiempos.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pasoId, pantalla, lista, versionObjetivos, buscarObjetivo]);

  if (!activo) return null;

  const alAcomodarse = (e) => {
    const { width, height } = e.nativeEvent.layout;
    setPantalla((p) => (p?.ancho === width && p?.alto === height ? p : { ancho: width, alto: height }));
  };

  const posicion = pantalla && hueco !== MIDIENDO
    ? posicionCartelito({ hueco, pantalla, cartelito: { ancho: ANCHO_CARTELITO, alto: altoCartelito } })
    : null;

  return (
    <View ref={capaRef} collapsable={false} style={[StyleSheet.absoluteFill, styles.capa]} pointerEvents="box-none" onLayout={alAcomodarse}>
      {hueco === MIDIENDO && <View style={StyleSheet.absoluteFill} />}
      {hueco === null && <View style={[StyleSheet.absoluteFill, styles.oscuro]} />}
      {hueco && hueco !== MIDIENDO && (
        <>
          <View style={[styles.oscuro, { position: 'absolute', left: 0, right: 0, top: 0, height: hueco.y }]} />
          <View style={[styles.oscuro, { position: 'absolute', left: 0, right: 0, top: hueco.y + hueco.alto, bottom: 0 }]} />
          <View style={[styles.oscuro, { position: 'absolute', left: 0, width: hueco.x, top: hueco.y, height: hueco.alto }]} />
          <View style={[styles.oscuro, { position: 'absolute', left: hueco.x + hueco.ancho, right: 0, top: hueco.y, height: hueco.alto }]} />
          {/* Sin "tocá lo iluminado", el hueco tampoco responde */}
          {!paso.esperaToque && <View style={[styles.marco, { left: hueco.x, top: hueco.y, width: hueco.ancho, height: hueco.alto, borderWidth: 0 }]} />}
          <View pointerEvents="none" style={[styles.marco, { left: hueco.x, top: hueco.y, width: hueco.ancho, height: hueco.alto }]} />
        </>
      )}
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

const styles = StyleSheet.create({
  capa: { zIndex: 100 }, // Por encima del menú de pausa de las clases
  oscuro: { backgroundColor: COLOR_OSCURO },
  marco: { position: 'absolute', borderRadius: RADIO_HUECO, borderWidth: 2, borderColor: COLORES.amarillo },
});
