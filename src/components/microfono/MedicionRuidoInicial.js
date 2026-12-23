// Archivo: src/components/microfono/MedicionRuidoInicial.js
// Recién dado el permiso del micrófono: pide silencio y mide el ruido del lugar unos segundos,
// así el detector de notas ya sabe cuánto ruido hay cuando se empieza a tocar (ver useRuidoAmbiente).
// El audio se procesa en el celular: no se guarda ni se envía.
import { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { useRuidoAmbiente } from '../../hooks/microfono/captura/useRuidoAmbiente';
import { ruidoMedido } from '../../utils/musica/microfono/ruidoAmbiente';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { Text } from '../ui/Texto';

// Lo que tarda en llenarse la barra: alcanza para abrir el micrófono y medir (~2,5 s)
const MS_MEDICION = 3000;
// Si el celular tarda más en abrir el micrófono, se espera la medición hasta este tope
const MS_MEDICION_MAXIMA = 6000;
const MS_REVISAR = 250;

export function MedicionRuidoInicial({ onTerminar }) {
  const progreso = useRef(new Animated.Value(0)).current;
  const terminar = useRef(onTerminar);
  terminar.current = onTerminar;

  useRuidoAmbiente(true, { medicionInicial: true });

  useEffect(() => {
    Animated.timing(progreso, { toValue: 1, duration: MS_MEDICION, useNativeDriver: false }).start();
    const inicio = Date.now();
    let espera;
    const revisar = () => {
      const transcurrido = Date.now() - inicio;
      if ((transcurrido >= MS_MEDICION && ruidoMedido()) || transcurrido >= MS_MEDICION_MAXIMA) terminar.current();
      else espera = setTimeout(revisar, MS_REVISAR);
    };
    espera = setTimeout(revisar, MS_MEDICION);
    return () => clearTimeout(espera);
  }, [progreso]);

  const ancho = progreso.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View accessibilityLiveRegion="polite">
      <Text style={styles.titulo}>Quedate en silencio un momento 🎧</Text>
      <Text style={styles.texto}>Estamos escuchando el lugar para reconocer mejor tu guitarra. No toques todavía.</Text>
      <View style={styles.barra} accessibilityLabel="Midiendo el ruido del lugar">
        <Animated.View style={[styles.relleno, { width: ancho }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titulo: { color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  texto: { color: '#fff', fontSize: 14, lineHeight: 20, textAlign: 'center', marginBottom: 12 },
  barra: { height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' },
  relleno: { height: '100%', borderRadius: 5, backgroundColor: COLORES.verde },
});
