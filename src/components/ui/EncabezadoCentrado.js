// Archivo: src/components/ui/EncabezadoCentrado.js
// La barra de arriba de las pantallas: botones a la izquierda, botones a la derecha y el título en el centro de
// la pantalla, en cualquier celular (cuánto ocupa cada lado no lo corre). Si no entra justo en el centro sin
// tapar los botones, se corre lo mínimo (ver utils/encabezado.js). La usan ScreenHeader y HeaderHome.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ubicarTitulo } from '../../utils/encabezado';

// Alto de todos los botones del encabezado (menú, Volver, campanita, XP y racha): así quedan parejos
export const ALTO_BOTON_ENCABEZADO = 36;
const SEPARACION = 12;

// izquierda, centro y derecha: lo que va en cada lugar. Lo de la izquierda puede achicarse (un saludo que se
// recorta) hasta `anchoMinimoIzquierda` (el botón del menú); lo de la derecha no se achica.
export function EncabezadoCentrado({ izquierda, centro, derecha, anchoMinimoIzquierda = ALTO_BOTON_ENCABEZADO, style }) {
  const [medidas, setMedidas] = useState({ ancho: 0, derecha: 0, centro: 0 });
  const medir = (clave) => (e) => {
    const valor = e.nativeEvent.layout.width;
    setMedidas((m) => (Math.abs(m[clave] - valor) < 0.5 ? m : { ...m, [clave]: valor }));
  };
  const medido = medidas.ancho > 0 && medidas.centro > 0;
  const { anchoMaximo, left, anchoIzquierda } = ubicarTitulo({
    ancho: medidas.ancho,
    izquierda: anchoMinimoIzquierda,
    derecha: medidas.derecha,
    centro: medidas.centro,
    separacion: SEPARACION,
  });

  return (
    <View style={[styles.barra, style]} onLayout={medir('ancho')}>
      <View style={[styles.izquierda, medido && { maxWidth: anchoIzquierda }]}>{izquierda}</View>
      <View style={styles.derecha} onLayout={medir('derecha')}>{derecha}</View>
      {/* Hasta medirlo no se ve, para que no aparezca en un lugar y salte a otro */}
      <View
        style={[styles.centro, medidas.ancho > 0 && { maxWidth: anchoMaximo }, medido ? { left } : styles.sinMedir]}
        onLayout={medir('centro')}
      >
        {centro}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: ALTO_BOTON_ENCABEZADO },
  izquierda: { flexDirection: 'row', alignItems: 'center', gap: SEPARACION, flexShrink: 1, minWidth: 0 },
  derecha: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0, marginLeft: 'auto' },
  centro: { position: 'absolute', top: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  sinMedir: { left: 0, opacity: 0 },
});
