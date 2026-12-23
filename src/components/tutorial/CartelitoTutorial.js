// Archivo: src/components/tutorial/CartelitoTutorial.js
// El globito del tutorial: título, explicación, "Paso 2 de 6" y "Siguiente" (salvo en los pasos que piden
// tocar lo iluminado: ahí lo señala una manito, ver ManitoTutorial). Siempre se puede "Saltear tutorial".
// Una flechita apunta a lo iluminado.
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button } from '../ui/Button';
import { ConfirmarSalidaTutorial } from './ConfirmarSalidaTutorial';
import { COLORES } from '../../theme/colores';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { Text } from '../ui/Texto';

export const ANCHO_CARTELITO = 290;
// Si al lado de lo iluminado no entra con su ancho, se angosta hasta acá antes de ponerse encima. Pensado para el menú de
// pausa (320 de ancho, en el centro): al costado quedan desde ~130 puntos (celular de 640 apaisado, o iPhone SE) hasta
// ~180 (iPhone con isla dinámica), y tiene que entrar en todos.
export const ANCHO_MINIMO_CARTELITO = 110;
// Más angosto que esto, el cartelito pasa a la versión compacta: letra más chica y el pie en columna
const ANCHO_COMPACTO = 200;
const TAM_FLECHA = 14;

// posicion: { left, top, lado, flecha, ancho? } (ver utils/tutorial/posicionCartelito.js)
// `confirmandoSalida`: en vez de la explicación, pregunta "¿Salir del tutorial?" (lo pide "Saltear tutorial")
export function CartelitoTutorial({ paso, numero, posicion, confirmandoSalida, onSiguiente, onSaltear, onMedir }) {
  const esUltimo = !!numero && numero.actual === numero.total; // El último cartelito dice "Terminar"
  const ancho = posicion.ancho ?? ANCHO_CARTELITO;
  const compacto = ancho < ANCHO_COMPACTO;
  return (
    <View
      style={[styles.tarjeta, compacto && styles.tarjetaCompacta, { left: posicion.left, top: posicion.top, width: ancho }]}
      onLayout={(e) => onMedir?.({ ancho: e.nativeEvent.layout.width, alto: e.nativeEvent.layout.height })}
      accessibilityLiveRegion="polite"
    >
      {posicion.lado && <View pointerEvents="none" style={[styles.flecha, estiloFlecha(posicion)]} />}
      {confirmandoSalida ? <ConfirmarSalidaTutorial compacto={compacto} /> : (
        <ExplicacionPaso paso={paso} numero={numero} esUltimo={esUltimo} compacto={compacto} onSiguiente={onSiguiente} onSaltear={onSaltear} />
      )}
    </View>
  );
}

// `compacto`: angosto (al costado del menú de pausa en un celular chico). El número va debajo del título, la letra es
// más chica y "Siguiente" ocupa todo el ancho, con "Saltear tutorial" debajo
function ExplicacionPaso({ paso, numero, esUltimo, compacto, onSiguiente, onSaltear }) {
  return (
    <>
      <View style={[styles.encabezado, compacto && styles.encabezadoCompacto]}>
        <Text style={[styles.titulo, compacto && styles.tituloCompacto]}>{paso.titulo}</Text>
        {numero && <Text style={styles.numero}>Paso {numero.actual} de {numero.total}</Text>}
      </View>
      <Text style={[styles.texto, compacto && styles.textoCompacto]}>{paso.texto}</Text>
      <View style={[styles.pie, compacto && styles.pieCompacto]}>
        <TouchableOpacity onPress={onSaltear} hitSlop={8} accessibilityRole="button" accessibilityLabel="Saltear tutorial">
          <Text style={[styles.saltear, compacto && styles.centrado]}>Saltear tutorial</Text>
        </TouchableOpacity>
        {(!paso.esperaToque || paso.sinOscuro)
          && <Button title={esUltimo ? 'Terminar' : 'Siguiente'} tamano="chico" iconoDerecha={esUltimo || compacto ? undefined : 'adelante'} onPress={onSiguiente} style={[styles.boton, compacto && styles.botonCompacto]} />}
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
  tarjetaCompacta: { padding: 10 },
  encabezadoCompacto: { flexDirection: 'column', alignItems: 'flex-start', gap: 2 },
  tituloCompacto: { fontSize: 15 },
  textoCompacto: { fontSize: 13, lineHeight: 18 },
  // Column-reverse: "Siguiente" arriba, a todo el ancho, y "Saltear tutorial" centrado debajo
  pieCompacto: { flexDirection: 'column-reverse', alignItems: 'stretch', gap: 8, marginTop: 10 },
  botonCompacto: { width: '100%', paddingHorizontal: 8 },
  centrado: { textAlign: 'center' },
});
