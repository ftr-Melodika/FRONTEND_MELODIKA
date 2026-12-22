// Archivo: src/components/tutorial/CartelitoTutorial.js
// El globito del tutorial: título, explicación, "Paso 2 de 6" y "Siguiente" (salvo en los pasos que piden
// tocar lo iluminado: ahí lo señala una manito, ver ManitoTutorial). Siempre se puede "Saltear tutorial".
// Una flechita apunta a lo iluminado.
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../ui/Button';
import { ConfirmarSalidaTutorial } from './ConfirmarSalidaTutorial';
import { COLORES } from '../../theme/colores';
import { FUENTE_TITULO } from '../../theme/fuentes';

export const ANCHO_CARTELITO = 290;
// Si al lado de lo iluminado no entra con su ancho, se angosta hasta acá antes de ponerse encima (ej. el menú de pausa:
// en un iPhone con isla dinámica quedan unos 177 puntos a cada costado, y con 200 caía encima del menú)
export const ANCHO_MINIMO_CARTELITO = 150;
const TAM_FLECHA = 14;

// posicion: { left, top, lado, flecha, ancho? } (ver utils/tutorial/posicionCartelito.js)
// `confirmandoSalida`: en vez de la explicación, pregunta "¿Salir del tutorial?" (lo pide "Saltear tutorial")
export function CartelitoTutorial({ paso, numero, posicion, confirmandoSalida, onSiguiente, onSaltear, onMedir }) {
  const esUltimo = !!numero && numero.actual === numero.total; // El último cartelito dice "Terminar"
  return (
    <View
      style={[styles.tarjeta, { left: posicion.left, top: posicion.top, width: posicion.ancho ?? ANCHO_CARTELITO }]}
      onLayout={(e) => onMedir?.({ ancho: e.nativeEvent.layout.width, alto: e.nativeEvent.layout.height })}
      accessibilityLiveRegion="polite"
    >
      {posicion.lado && <View pointerEvents="none" style={[styles.flecha, estiloFlecha(posicion)]} />}
      {confirmandoSalida ? <ConfirmarSalidaTutorial /> : (
        <ExplicacionPaso paso={paso} numero={numero} esUltimo={esUltimo} onSiguiente={onSiguiente} onSaltear={onSaltear} />
      )}
    </View>
  );
}

function ExplicacionPaso({ paso, numero, esUltimo, onSiguiente, onSaltear }) {
  return (
    <>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>{paso.titulo}</Text>
        {numero && <Text style={styles.numero}>Paso {numero.actual} de {numero.total}</Text>}
      </View>
      <Text style={styles.texto}>{paso.texto}</Text>
      <View style={styles.pie}>
        <TouchableOpacity onPress={onSaltear} hitSlop={8} accessibilityRole="button" accessibilityLabel="Saltear tutorial">
          <Text style={styles.saltear}>Saltear tutorial</Text>
        </TouchableOpacity>
        {(!paso.esperaToque || paso.sinOscuro)
          && <Button title={esUltimo ? 'Terminar' : 'Siguiente'} tamano="chico" iconoDerecha={esUltimo ? undefined : 'adelante'} onPress={onSiguiente} style={styles.boton} />}
      </View>
    </>
  );
}

// Un cuadradito girado 45° que asoma del borde del cartelito que mira al hueco. Al girarlo, la
// esquina con borde queda como punta: arriba-izquierda apunta arriba, abajo-derecha abajo,
// abajo-izquierda a la izquierda y arriba-derecha a la derecha.
const BORDE = 1.5;
function estiloFlecha({ lado, flecha }) {
  const medio = -TAM_FLECHA / 2;
  const desplazamiento = flecha - TAM_FLECHA / 2;
  if (lado === 'abajo') return { top: medio, left: desplazamiento, borderTopWidth: BORDE, borderLeftWidth: BORDE };
  if (lado === 'arriba') return { bottom: medio, left: desplazamiento, borderBottomWidth: BORDE, borderRightWidth: BORDE };
  if (lado === 'derecha') return { left: medio, top: desplazamiento, borderBottomWidth: BORDE, borderLeftWidth: BORDE };
  return { right: medio, top: desplazamiento, borderTopWidth: BORDE, borderRightWidth: BORDE };
}

const styles = StyleSheet.create({
  tarjeta: {
    position: 'absolute', padding: 14, borderRadius: 16,
    backgroundColor: COLORES.tarjeta, borderWidth: 1.5, borderColor: COLORES.lila,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 12,
  },
  flecha: {
    position: 'absolute', width: TAM_FLECHA, height: TAM_FLECHA, backgroundColor: COLORES.tarjeta,
    borderColor: COLORES.lila, transform: [{ rotate: '45deg' }],
  },
  encabezado: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  titulo: { flexShrink: 1, color: '#fff', fontSize: 17, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  numero: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '600' },
  texto: { color: 'rgba(255,255,255,0.9)', fontSize: 14, lineHeight: 20, marginTop: 6 },
  // Angosto, "Siguiente" baja a otra línea en vez de salirse
  pie: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 12 },
  saltear: { color: 'rgba(255,255,255,0.7)', fontSize: 13, textDecorationLine: 'underline' },
  boton: { width: 'auto', marginVertical: 0, paddingHorizontal: 14 },
});
