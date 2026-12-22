import { Icono, COLORES_ICONO } from '../icono/Icono';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { MenuButton } from '../menu/MenuButton';
import { BotonVolver } from '../menu/BotonVolver';
import { EncabezadoCentrado, ALTO_BOTON_ENCABEZADO } from '../ui/EncabezadoCentrado';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { ObjetivoTutorial } from '../tutorial/ObjetivoTutorial';
import { Text } from '../ui/Texto';

// `onVolverInicio`: si se pasa, suma "← Volver" a la derecha, que vuelve a Inicio (la lista de cursos la usa; Inicio no).
// Con `curso` muestra su nombre y un botón para volver a la lista (onVolver); sin curso, `titulo` (por defecto "Tus cursos").
// `conSaludo`: "Hola, …" al lado del menú (solo Inicio; en Cursos no se repite).
// `conObjetivosTutorial`: si el tutorial puede iluminar sus partes (el menú, la campanita, XP y racha). Cursos lo
// apaga: las dos pantallas quedan montadas y el tutorial no debe encontrar dos campanitas.
// El título va en el centro de la pantalla (EncabezadoCentrado); todos los botones tienen el mismo alto.
export function HeaderHome({ perfil, cuenta, curso, titulo = 'Tus cursos', iconoTitulo = 'guitarra', solicitudesPendientes = 0, onVolver, onVolverInicio, onOpenMenu, onOpenNotificaciones, conSaludo = false, conObjetivosTutorial = true }) {
  const objetivo = (id) => (conObjetivosTutorial ? id : undefined);
  // Determinamos el nombre a mostrar directamente acá
  const nombreMostrar = perfil ? perfil.nombre : cuenta?.email?.split('@')[0];
  const racha = perfil?.racha ?? 0;

  // Izquierda: menú (+ saludo en Inicio, que se recorta si no entra)
  const izquierda = (
    <>
      <ObjetivoTutorial id={objetivo('botonMenu')}>
        <MenuButton onPress={onOpenMenu} />
      </ObjetivoTutorial>
      {conSaludo && (
        <Text style={styles.welcomeText} numberOfLines={1}>
          Hola, {nombreMostrar}
        </Text>
      )}
    </>
  );

  // Centro: curso actual o título (se achica la letra antes de cortarse)
  const centro = (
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
  );

  // Derecha: estadísticas (nunca se achican)
  const derecha = (
    <>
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
    </>
  );

  return <EncabezadoCentrado style={styles.topBar} izquierda={izquierda} centro={centro} derecha={derecha} />;
}

const RADIO_REDONDO = ALTO_BOTON_ENCABEZADO / 2;

const styles = StyleSheet.create({
  topBar: { minHeight: 50, marginBottom: 10 },
  welcomeText: { color: '#fff', fontSize: 16, fontFamily: FUENTE_TITULO, fontWeight: 'bold', flexShrink: 1 },
  center: { flexShrink: 1, alignItems: 'center', minWidth: 0 },
  cursoFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, maxWidth: '100%' },
  courseTitle: { flexShrink: 1, color: '#fff', fontSize: 20, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  cambiar: { color: '#fff', fontSize: 11, marginTop: 1 },
  statChip: { flexDirection: 'row', alignItems: 'center', height: ALTO_BOTON_ENCABEZADO, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', borderRadius: RADIO_REDONDO, paddingHorizontal: 10, gap: 5 },
  campana: { width: ALTO_BOTON_ENCABEZADO, height: ALTO_BOTON_ENCABEZADO, borderRadius: RADIO_REDONDO, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  badge: { position: 'absolute', top: -5, right: -5, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ff4d67', borderWidth: 1, borderColor: '#fff' },
  badgeTexto: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  statText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});
