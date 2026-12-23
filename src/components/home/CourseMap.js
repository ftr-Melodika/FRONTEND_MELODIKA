// Archivo: src/components/home/CourseMap.js
import { Icono } from '../icono/Icono';
import { useEffect, useRef, useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { COLORES } from '../../theme/colores';
import { ObjetivoTutorial } from '../tutorial/ObjetivoTutorial';
import { Text } from '../ui/Texto';

const ANCHO_NODO = 200;
const TAMANO_CIRCULO = 80;
const PADDING_MAPA = 40;
// Una clase salteada (omitida) abre la siguiente pero queda pendiente: se ve en amarillo, con un reloj.
// Cómo lo dice el lector de pantalla
const NOMBRE_ESTADO = { completada: 'completado', disponible: 'disponible', bloqueada: 'bloqueado' };

export function CourseMap({ lecciones, onLeccionPress }) {
  const scrollRef = useRef(null);
  const [anchoVisible, setAnchoVisible] = useState(0);
  // Si hay pocas lecciones, los nodos se agrandan para llenar el ancho; si hay muchas, se hace scroll
  const calcularAnchoNodo = (ancho) => Math.max(ANCHO_NODO, (ancho - PADDING_MAPA * 2) / Math.max(lecciones.length, 1));
  const anchoNodo = calcularAnchoNodo(anchoVisible);
  // La lección "actual" es la primera disponible: la resaltamos y hacemos scroll hasta ella
  const indiceActual = lecciones.findIndex((l) => l.estado === 'disponible');

  const enfocada = useIsFocused();
  // La lección que se centró la última vez: mientras no cambie, no se mueve lo que se haya deslizado
  const centrada = useRef(null);

  const centrarActual = (ancho, animated) => {
    if (indiceActual <= 0 || !ancho || !scrollRef.current) return;
    const nodo = calcularAnchoNodo(ancho);
    const x = PADDING_MAPA + indiceActual * nodo + nodo / 2 - ancho / 2;
    scrollRef.current.scrollTo({ x: Math.max(0, x), animated });
    centrada.current = indiceActual;
  };

  const handleLayout = (ancho) => {
    setAnchoVisible(ancho);
    centrarActual(ancho, false);
  };

  // Al volver de una lección la actual es otra: se centra la nueva
  useEffect(() => {
    if (enfocada && centrada.current !== indiceActual) centrarActual(anchoVisible, true);
  }, [enfocada, indiceActual, anchoVisible]);

  return (
    <View style={styles.mapSection} onLayout={(e) => handleLayout(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollMapContent}
      >
        {lecciones.map((leccion, index) => {
          const esActual = index === indiceActual;
          const siguienteCompletada = lecciones[index + 1] && leccion.estado === 'completada';
          return (
            // La clase actual es la que ilumina el tutorial
            <ObjetivoTutorial key={leccion.id} id={esActual ? 'claseActual' : null} style={[styles.nodeContainer, { width: anchoNodo }]}>
              {/* Línea hacia el siguiente nodo (violeta si ya avanzaste por ahí) */}
              {index < lecciones.length - 1 && (
                <View style={[styles.horizontalConnector, { left: anchoNodo / 2, width: anchoNodo }, siguienteCompletada && styles.connectorHecho]} />
              )}

              <TouchableOpacity
                style={[
                  styles.circleNode,
                  leccion.estado === 'completada' && styles.nodeCompletado,
                  leccion.omitida && styles.nodePendiente,
                  leccion.estado === 'disponible' && styles.nodeDisponible,
                  leccion.estado === 'bloqueada' && styles.nodeBloqueado,
                  esActual && styles.nodeActual,
                ]}
                onPress={() => onLeccionPress(leccion)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`${leccion.titulo}, ${leccion.omitida ? 'pendiente' : NOMBRE_ESTADO[leccion.estado]}`}
              >
                <Icono nombre={leccion.omitida ? 'reloj' : leccion.estado === 'completada' ? 'check' : leccion.estado === 'disponible' ? 'guitarra' : 'candado'} tamano={36} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.nodeCard, esActual && styles.nodeCardActual]}
                onPress={() => onLeccionPress(leccion)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={leccion.titulo}
              >
                <Text style={styles.nodeTitle} numberOfLines={2}>{leccion.titulo}</Text>
                <Text style={[styles.nodeSubtitle, leccion.omitida && styles.subtituloPendiente]} numberOfLines={1}>
                  {leccion.omitida ? `Pendiente • ${leccion.xp} XP` : `${leccion.tipo} • ${leccion.xp} XP`}
                </Text>
              </TouchableOpacity>
            </ObjetivoTutorial>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapSection: { flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 25, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.15)', overflow: 'hidden' },
  scrollMapContent: { alignItems: 'center', paddingHorizontal: PADDING_MAPA, flexGrow: 1 },
  nodeContainer: { alignItems: 'center', paddingVertical: 10 },
  // Arranca en el centro de este círculo y llega al centro del siguiente
  horizontalConnector: { position: 'absolute', top: 10 + TAMANO_CIRCULO / 2 - 3, height: 6, borderRadius: 3, backgroundColor: 'rgba(255, 255, 255, 0.2)' },
  connectorHecho: { backgroundColor: '#a884ff' },
  circleNode: { width: TAMANO_CIRCULO, height: TAMANO_CIRCULO, borderRadius: TAMANO_CIRCULO / 2, justifyContent: 'center', alignItems: 'center', borderWidth: 3 },
  nodeCompletado: { backgroundColor: '#a884ff', borderColor: '#fff' },
  nodePendiente: { backgroundColor: '#8a6d1f', borderColor: COLORES.amarillo },
  subtituloPendiente: { color: COLORES.amarillo },
  nodeDisponible: { backgroundColor: COLORES.violeta, borderColor: COLORES.lila },
  nodeBloqueado: { backgroundColor: '#5b5294', borderColor: 'rgba(255, 255, 255, 0.3)' },
  nodeActual: { borderColor: '#fff', borderWidth: 4, shadowColor: COLORES.lila, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.9, shadowRadius: 12, elevation: 10 },
  nodeCard: { marginTop: 12, width: 160, minHeight: 58, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' },
  nodeCardActual: { borderColor: COLORES.lila, backgroundColor: 'rgba(178, 140, 255, 0.18)' },
  nodeTitle: { color: '#fff', fontSize: 13, fontWeight: 'bold', textAlign: 'center' },
  nodeSubtitle: { color: 'rgba(255, 255, 255, 0.65)', fontSize: 11, marginTop: 4 },
});
