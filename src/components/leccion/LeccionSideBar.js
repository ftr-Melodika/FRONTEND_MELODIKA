// Archivo: src/components/leccion/LeccionSideBar.js
import { TextoConIcono, COLORES_ICONO } from '../icono/Icono';
import { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MenuButton } from '../menu/MenuButton';
import { SideMenu } from '../menu/SideMenu';
import { BotonVolver } from '../menu/BotonVolver';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { ObjetivoTutorial } from '../tutorial/ObjetivoTutorial';
import { Text } from '../ui/Texto';

// `onVolver`: la flecha "← Volver" que sale de la clase
export function LeccionSidebar({ leccion, paso, totalPasos, instruccion, onVolver }) {
  const insets = useSafeAreaInsets();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <View style={[styles.sidebar, { marginLeft: Math.max(insets.left, 10) }]}>
      <View style={styles.topRow}>
        <MenuButton onPress={() => setIsMenuOpen(true)} />
        {onVolver && <BotonVolver onPress={onVolver} />}
      </View>
      <Text style={styles.pasosText}>Paso {paso} de {totalPasos}</Text>

      <Text style={styles.title} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.75}>
        {leccion?.titulo || 'Lección'}
      </Text>
      <TextoConIcono nombre="rayo" tamano={15} acento={COLORES_ICONO.rayo} style={styles.xpText}>{leccion?.xp ?? 0} XP</TextoConIcono>

      {/* Barrita de progreso de los pasos */}
      <View style={styles.dotsRow}>
        {[...Array(totalPasos)].map((_, i) => (
          <View key={i} style={[styles.dot, i < paso && styles.dotActivo]} />
        ))}
      </View>

      {/* El tutorial de bienvenida la señala en la primera clase */}
      <ObjetivoTutorial id="instruccionLeccion" style={styles.instructionsScroll}>
        <ScrollView style={styles.instructionsScroll} contentContainerStyle={styles.instructionsContent}>
          <Text style={styles.instructionInfo}>{instruccion}</Text>
        </ScrollView>
      </ObjetivoTutorial>

      {leccion?.estado === 'completada' && (
        <TextoConIcono nombre="completado" tamano={15} acento={COLORES_ICONO.verde} centrado style={styles.yaHecha}>Ya completaste esta lección</TextoConIcono>
      )}

      <SideMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: '30%', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 20, padding: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  pasosText: { color: '#fff', fontSize: 13, fontWeight: 'bold', marginBottom: 8 },
  title: { fontSize: 20, color: '#fff', fontFamily: FUENTE_TITULO, fontWeight: 'bold', marginBottom: 6 },
  xpText: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600', marginBottom: 10 },
  dotsRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)' },
  dotActivo: { backgroundColor: COLORES.lila },
  instructionsScroll: { flex: 1 },
  instructionsContent: { flexGrow: 1, justifyContent: 'center' },
  instructionInfo: { color: 'rgba(255,255,255,0.85)', fontSize: 15, lineHeight: 22 },
  yaHecha: { color: 'rgba(255,255,255,0.6)', fontSize: 12, textAlign: 'center', marginTop: 6 },
});
