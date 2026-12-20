// Archivo: src/components/tutorial/CartelitoTutorial.js
// El globito del tutorial: título, explicación, "Paso 2 de 6" y cómo seguir ("Siguiente", o la pista
// de tocar lo iluminado). Siempre se puede "Saltear tutorial". Una flechita apunta a lo iluminado.
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../ui/Button';
import { COLORES } from '../../theme/colores';
import { FUENTE_TITULO } from '../../theme/fuentes';

export const ANCHO_CARTELITO = 290;
const TAM_FLECHA = 14;

// posicion: { left, top, lado, flecha } (ver utils/tutorial/posicionCartelito.js)
export function CartelitoTutorial({ paso, numero, posicion, onSiguiente, onSaltear, onMedir }) {
  return (
    <View
      style={[styles.tarjeta, { left: posicion.left, top: posicion.top }]}
      onLayout={(e) => onMedir?.({ ancho: e.nativeEvent.layout.width, alto: e.nativeEvent.layout.height })}
      accessibilityLiveRegion="polite"
    >
      {posicion.lado && <View pointerEvents="none" style={[styles.flecha, estiloFlecha(posicion)]} />}
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>{paso.titulo}</Text>
        {numero && <Text style={styles.numero}>Paso {numero.actual} de {numero.total}</Text>}
      </View>
      <Text style={styles.texto}>{paso.texto}</Text>
      <View style={styles.pie}>
        <TouchableOpacity onPress={onSaltear} hitSlop={8} accessibilityRole="button" accessibilityLabel="Saltear tutorial">
          <Text style={styles.saltear}>Saltear tutorial</Text>
        </TouchableOpacity>
        {paso.esperaToque
          ? <Text style={styles.pista}>Tocá lo iluminado 👆</Text>
          : <Button title="Siguiente" tamano="chico" iconoDerecha="adelante" onPress={onSiguiente} style={styles.boton} />}
      </View>
    </View>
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
    position: 'absolute', width: ANCHO_CARTELITO, padding: 14, borderRadius: 16,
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
  pie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 12 },
  saltear: { color: 'rgba(255,255,255,0.7)', fontSize: 13, textDecorationLine: 'underline' },
  pista: { color: COLORES.amarillo, fontSize: 13, fontWeight: 'bold' },
  boton: { width: 'auto', marginVertical: 0, paddingHorizontal: 14 },
});
