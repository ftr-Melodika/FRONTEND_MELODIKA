// Archivo: src/components/home/TarjetasAvances.js
// Tres tarjetitas en Inicio: Logros, Progreso y Ranking, cada una con un dato y que abre su pantalla.
// Mientras el dato no llegó (o si falló), muestran solo su nombre y "Ver más": nunca un número inventado.
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Icono, COLORES_ICONO } from '../icono/Icono';
import { ObjetivoTutorial } from '../tutorial/ObjetivoTutorial';
import { Text } from '../ui/Texto';

const SIN_DATO = 'Ver más';

function TarjetaAvance({ icono, acento, titulo, dato, onPress }) {
  const texto = dato ?? SIN_DATO;
  return (
    <TouchableOpacity
      style={styles.tarjeta}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`${titulo}: ${texto}`}
    >
      <Icono nombre={icono} tamano={26} acento={acento} />
      <View style={styles.textos}>
        {/* En pantallas angostas la letra se achica antes de cortarse */}
        <Text style={styles.titulo} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{titulo}</Text>
        <Text style={[styles.dato, !dato && styles.sinDato]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{texto}</Text>
      </View>
    </TouchableOpacity>
  );
}

const textoRanking = (ranking) => {
  if (ranking === undefined) return null; // Todavía no se sabe
  return ranking ? `Puesto ${ranking.puesto}` : 'Sumate a uno';
};

// `avances`: lo que arma useInicio ({ logros, progreso, ranking }). `onAbrir(pantalla)`
export function TarjetasAvances({ avances, onAbrir }) {
  const { logros, progreso, ranking } = avances;
  return (
    <ObjetivoTutorial id="tarjetasAvances" style={styles.fila}>
      <TarjetaAvance
        icono="trofeo"
        acento={COLORES_ICONO.oro}
        titulo="Logros"
        dato={logros ? `${logros.conseguidos} de ${logros.total}` : null}
        onPress={() => onAbrir('Logros')}
      />
      <TarjetaAvance
        icono="barras"
        acento={COLORES_ICONO.celeste}
        titulo="Progreso"
        dato={progreso === null ? null : `${progreso}% hecho`}
        onPress={() => onAbrir('Progreso')}
      />
      <TarjetaAvance
        icono="medalla1"
        acento={COLORES_ICONO.plata}
        titulo="Ranking"
        dato={textoRanking(ranking)}
        onPress={() => onAbrir('Ranking')}
      />
    </ObjetivoTutorial>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 10, marginTop: 12 },
  tarjeta: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 64, paddingVertical: 10, paddingHorizontal: 10,
    borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  textos: { flex: 1, minWidth: 0 },
  titulo: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  dato: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600', marginTop: 2 },
  sinDato: { color: 'rgba(255,255,255,0.55)', fontWeight: 'normal' },
});
