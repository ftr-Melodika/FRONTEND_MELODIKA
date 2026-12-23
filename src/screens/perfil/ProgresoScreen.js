import { Icono, TextoConIcono, COLORES_ICONO } from '../../components/icono/Icono';
import { useContext } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { LoadingModal } from '../../components/ui/estados/LoadingModal';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Button } from '../../components/ui/Button';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { AuthContext } from '../../context/AuthContext';
import { useResumen, useActualizarAlEnfocar, mensajeError, datosDesactualizados, TEXTO_DATOS_DESACTUALIZADOS } from '../../hooks/useConsultas';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { estadoDesdeMenu } from '../../utils/navegacion';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';

export function ProgresoScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);

  // Con caché: si ya se vio, aparece al instante y se actualiza en segundo plano
  const consulta = useResumen(perfil?.id);
  useActualizarAlEnfocar(consulta);
  const resumen = consulta.data ?? null;
  const loading = consulta.isPending;
  const error = mensajeError(consulta);

  const stats = {
    xp: resumen?.xp ?? perfil?.xp ?? 0,
    racha: resumen?.racha ?? perfil?.racha ?? 0,
    leccionesCompletadas: resumen?.leccionesCompletadas ?? 0,
    totalLecciones: resumen?.totalLecciones ?? 0,
  };
  const cursoActual = resumen?.cursoActual;

  // Va a Cursos ya dentro de los ejercicios del curso actual (sin curso, a la lista). "Atrás" vuelve a Inicio
  const continuarCurso = () =>
    navigation.reset(estadoDesdeMenu(navigation.getState().routes, 'Cursos', cursoActual?.id ? { cursoId: cursoActual.id } : undefined));

  return (
    <Background>
      <View style={[styles.container, margenes, { paddingBottom: Math.max(insets.bottom, 20) }]}>

        {/* HEADER */}
        <ScreenHeader title="Tu Progreso" />

        {datosDesactualizados(consulta) && <Text style={styles.textoDesactualizado}>{TEXTO_DATOS_DESACTUALIZADOS}</Text>}

        {/* Con error no se muestran las columnas: dirían todo en cero */}
        {error ? (
          <EstadoError mensaje={error} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} style={styles.error} />
        ) : (
          // CONTENIDO A DOS COLUMNAS (Ideal para formato horizontal)
          <View style={styles.contentRow}>

            {/* COLUMNA IZQUIERDA: Estadísticas Globales */}
            <View style={styles.statsColumn}>

              <View style={styles.statCard}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(178, 140, 255, 0.15)' }]}>
                  <Icono nombre="rayo" tamano={28} acento={COLORES_ICONO.rayo} />
                </View>
                <View style={styles.statTextWrapper}>
                  <Text style={styles.statLabel}>Experiencia Total</Text>
                  <Text style={styles.statValue}>{stats.xp} XP</Text>
                </View>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 165, 0, 0.15)' }]}>
                  <Icono nombre="llama" tamano={28} acento={COLORES_ICONO.llama} />
                </View>
                <View style={styles.statTextWrapper}>
                  <Text style={styles.statLabel}>Racha Actual</Text>
                  <Text style={styles.statValue}>{stats.racha} {stats.racha === 1 ? 'Día' : 'Días'}</Text>
                </View>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(50, 205, 50, 0.15)' }]}>
                  <Icono nombre="completado" tamano={28} acento={COLORES_ICONO.verde} />
                </View>
                <View style={styles.statTextWrapper}>
                  <Text style={styles.statLabel}>Lecciones Completadas</Text>
                  <Text style={styles.statValue}>{stats.leccionesCompletadas} / {stats.totalLecciones}</Text>
                </View>
              </View>

            </View>

            {/* COLUMNA DERECHA: Curso Actual y Barra de Progreso */}
            <View style={styles.courseColumn}>
              {/* El padding va en el contenido y no en el ScrollView: si no, abajo no queda margen y el botón se corta */}
              <ScrollView style={styles.courseCard} contentContainerStyle={styles.courseCardContenido}>
                <Text style={styles.courseOverline}>CURSO ACTIVO</Text>
                <TextoConIcono nombre="guitarra" tamano={28} style={styles.courseTitle} contenedorStyle={styles.courseTitleFila}>{cursoActual?.nombre || 'Sin cursos todavía'}</TextoConIcono>

                {/* Barra de progreso */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressHeaderRow}>
                    <Text style={styles.progressLabel}>Progreso del curso</Text>
                    <Text style={styles.progressPercentage}>{cursoActual?.porcentaje ?? 0}%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    {/* El ancho se llena dinámicamente según el porcentaje */}
                    <View style={[styles.progressBarFill, { width: `${cursoActual?.porcentaje ?? 0}%` }]} />
                  </View>
                </View>

                <Button title="Continuar con el curso" iconoDerecha="adelante" onPress={continuarCurso} />
              </ScrollView>
            </View>

          </View>
        )}

      </View>
      <LoadingModal visible={loading} text="Calculando tu progreso..." />
    </Background>
  );
}

const styles = StyleSheet.create({
  textoDesactualizado: { color: '#ffd35c', fontSize: 12, textAlign: 'center', marginBottom: 4 },
  container: { flex: 1, padding: 20, width: '100%' },

  error: { flex: 1 },

  // Layout principal
  contentRow: { flex: 1, flexDirection: 'row', gap: 20 },
  statsColumn: { flex: 1, justifyContent: 'space-between', paddingBottom: 10 },
  courseColumn: { flex: 1.2 },

  // Tarjetas de Estadísticas (Izquierda)
  statCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 15, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  iconCircle: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  statTextWrapper: { flex: 1 },
  statLabel: { color: 'rgba(255, 255, 255, 0.6)', fontSize: 13, fontWeight: '600', marginBottom: 4 },
  statValue: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

  // Tarjeta de Curso (Derecha)
  // Mismo estilo que las tarjetas de Canciones (ver TarjetaCancion)
  courseCard: { flex: 1, backgroundColor: 'rgba(30,26,92,0.88)', borderRadius: 16, borderWidth: 1.5, borderColor: COLORES.lila },
  courseCardContenido: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingBottom: 28 },
  courseOverline: { color: '#fff', fontSize: 12, fontWeight: 'bold', letterSpacing: 1.5, marginBottom: 8 },
  courseTitleFila: { marginBottom: 20 },
  courseTitle: { fontSize: 24, color: '#fff', fontFamily: FUENTE_TITULO, fontWeight: 'bold' },

  progressContainer: { marginBottom: 25 },
  progressHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressLabel: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 14, fontWeight: '600' },
  progressPercentage: { color: COLORES.verde, fontSize: 16, fontWeight: 'bold' },
  progressBarBg: { height: 12, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 6, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORES.lila, borderRadius: 6 },

});
