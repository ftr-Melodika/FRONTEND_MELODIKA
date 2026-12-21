import { Icono, COLORES_ICONO } from '../icono/Icono';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MenuButton } from '../menu/MenuButton';
import { BotonVolver } from '../menu/BotonVolver';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { ObjetivoTutorial } from '../tutorial/ObjetivoTutorial';

// `onVolverInicio`: si se pasa, suma "← Volver" a la derecha, que vuelve a Inicio (la lista de cursos la usa; Inicio no).
// Con `curso` muestra su nombre y un botón para volver a la lista (onVolver); sin curso, `titulo` (por defecto "Tus cursos").
// `conObjetivosTutorial`: si el tutorial puede iluminar sus partes. Inicio lo apaga mientras el tutorial corre en
// Cursos (las dos pantallas quedan montadas y el tutorial no debe encontrar dos campanitas).
export function HeaderHome({ perfil, cuenta, curso, titulo = 'Tus cursos', iconoTitulo = 'guitarra', solicitudesPendientes = 0, onVolver, onVolverInicio, onOpenMenu, onOpenNotificaciones, conObjetivosTutorial = true }) {
  const objetivo = (id) => (conObjetivosTutorial ? id : undefined);
  // Determinamos el nombre a mostrar directamente acá
  const nombreMostrar = perfil ? perfil.nombre : cuenta?.email?.split('@')[0];
  const racha = perfil?.racha ?? 0;

  return (
    <View style={styles.topBar}>
      {/* Izquierda: menú + saludo (el saludo se recorta si no entra) */}
      <View style={styles.left}>
        <ObjetivoTutorial id={objetivo('botonMenu')}>
          <MenuButton onPress={onOpenMenu} />
        </ObjetivoTutorial>
        <Text style={styles.welcomeText} numberOfLines={1}>
          Hola, {nombreMostrar}
        </Text>
        <Icono nombre="saludo" tamano={20} acento={COLORES_ICONO.rayo} />
      </View>

      {/* Centro: curso actual (se achica la letra antes de cortarse) */}
      <TouchableOpacity
        style={styles.center}
        onPress={onVolver}
        disabled={!onVolver}
        activeOpacity={0.7}
        accessibilityRole={onVolver ? 'button' : undefined}
        accessibilityLabel={onVolver ? 'Volver a todos los cursos' : undefined}
      >
        <View style={styles.cursoFila}>
          <Icono nombre={iconoTitulo} tamano={24} />
          <Text style={styles.courseTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {curso?.nombre || titulo}
          </Text>
        </View>
        {onVolver && <View style={styles.cursoFila}><Icono nombre="volver" tamano={12} color="#fff" /><Text style={styles.cambiar}>Todos los cursos</Text></View>}
      </TouchableOpacity>

      {/* Derecha: estadísticas (nunca se achican) */}
      <View style={styles.right}>
        <ObjetivoTutorial id={objetivo('campana')}>
          <TouchableOpacity
            style={styles.campana}
            onPress={onOpenNotificaciones}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={solicitudesPendientes > 0 ? `Notificaciones: ${solicitudesPendientes} ${solicitudesPendientes === 1 ? 'solicitud pendiente' : 'solicitudes pendientes'}` : 'Notificaciones'}
          >
            <Icono nombre="campana" tamano={20} />
            {solicitudesPendientes > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeTexto}>{solicitudesPendientes > 9 ? '9+' : solicitudesPendientes}</Text>
              </View>
            )}
          </TouchableOpacity>
        </ObjetivoTutorial>
        <ObjetivoTutorial id={objetivo('xp')} style={styles.statChip}>
          <Icono nombre="rayo" tamano={17} acento={COLORES_ICONO.rayo} />
          <Text style={styles.statText}>{perfil?.xp ?? 0} XP</Text>
        </ObjetivoTutorial>
        <ObjetivoTutorial id={objetivo('racha')} style={styles.statChip}>
          <Icono nombre="llama" tamano={17} acento={COLORES_ICONO.llama} />
          <Text style={styles.statText}>{racha} {racha === 1 ? 'día' : 'días'}</Text>
        </ObjetivoTutorial>
        {onVolverInicio && <BotonVolver onPress={onVolverInicio} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', minHeight: 50, marginBottom: 10, gap: 12 },
  left: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 0 },
  welcomeText: { color: '#fff', fontSize: 16, fontFamily: FUENTE_TITULO, fontWeight: 'bold', flexShrink: 1 },
  center: { flex: 1.3, alignItems: 'center', minWidth: 0 },
  cursoFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, maxWidth: '100%' },
  courseTitle: { flexShrink: 1, color: '#fff', fontSize: 20, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  cambiar: { color: '#fff', fontSize: 11, marginTop: 1 },
  right: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8, flexShrink: 0 },
  statChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, gap: 5 },
  campana: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  badge: { position: 'absolute', top: -5, right: -5, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ff4d67', borderWidth: 1, borderColor: '#fff' },
  badgeTexto: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  statText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});
