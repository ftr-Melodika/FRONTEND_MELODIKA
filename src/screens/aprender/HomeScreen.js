// Archivo: src/screens/aprender/HomeScreen.js
// Primero se ven los cursos; al elegir uno, sus ejercicios. Al volver de una lección se queda en el curso.
import { useState, useContext, useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, BackHandler } from 'react-native';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';
import { SideMenu } from '../../components/menu/SideMenu';
import { EstadoError } from '../../components/avisos/EstadoError';
import { EstadoVacio } from '../../components/avisos/EstadoVacio';
import { AuthContext } from '../../context/AuthContext';

import { HeaderHome } from '../../components/home/HeaderHome';
import { CourseMap } from '../../components/home/CourseMap';
import { CourseList } from '../../components/home/CourseList';
import { TarjetasSkeleton } from '../../components/ui/Skeleton';
import { PrimeraCuerdaModal } from '../../components/microfono/PrimeraCuerdaModal';
import { PermisoMicrofonoModal } from '../../components/microfono/PermisoMicrofonoModal';
import { usePermisoMicrofono } from '../../hooks/microfono/usePermisoMicrofono';

import {
  useMapa, useConteoSolicitudes, useActualizarAlEnfocar, mensajeError, datosDesactualizados, TEXTO_DATOS_DESACTUALIZADOS,
} from '../../hooks/useConsultas';
import { useServicioLecciones } from '../../hooks/useServicios';
import { useAvisos } from '../../hooks/useAvisos';

const INTERVALO_NOTIFICACIONES_MS = 30000;
const MAPA_VACIO = { cursos: [], curso: null, lecciones: [] };

export function HomeScreen({ navigation, route }) {
  const leccionesService = useServicioLecciones();
  const { mostrarAlerta } = useAvisos();
  // Nos traemos el perfil inyectado desde el contexto
  const { userData: cuenta, perfil, refrescarPerfil } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const enfocada = useIsFocused();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Recién creado el perfil: "Tocá cualquier cuerda para comenzar" (una sola vez)
  const [bienvenida, setBienvenida] = useState(!!route?.params?.bienvenida);
  // null = lista de cursos; un id = los ejercicios de ese curso
  const [cursoElegido, setCursoElegido] = useState(null);

  const perfilId = perfil?.id;

  // Datos con caché: si ya se vieron, aparecen al instante y se actualizan en segundo plano
  const consultaMapa = useMapa(perfilId, cursoElegido);
  const datosMapa = consultaMapa.data ?? MAPA_VACIO;
  const mapa = useMemo(
    () => ({ ...datosMapa, cursos: datosMapa.cursos ?? [], lecciones: datosMapa.lecciones ?? [] }),
    [datosMapa]
  );
  const cargando = consultaMapa.isPending && !consultaMapa.isError;
  // Sin datos guardados y con error: se explica qué pasó y se ofrece reintentar (nunca un curso inventado)
  const errorMapa = mensajeError(consultaMapa);

  // La campanita: se actualiza al volver a esta pantalla y cada 30 s mientras está visible.
  // Si la consulta falla se mantiene el último número.
  const { data: conteoSolicitudes } = useConteoSolicitudes(perfilId, { intervalo: enfocada ? INTERVALO_NOTIFICACIONES_MS : false });
  const solicitudesPendientes = conteoSolicitudes ?? 0;

  useActualizarAlEnfocar(consultaMapa);

  const permisoMicrofono = usePermisoMicrofono();

  useEffect(() => {
    if (!perfilId) navigation.replace('SelectUser');
  }, [perfilId, navigation]);

  // Al volver a esta pantalla (ej: al terminar una lección) se refresca el perfil para tener xp/racha al día
  useFocusEffect(
    useCallback(() => {
      refrescarPerfil();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  // Con la lista de cursos a la vista, se pide de antemano el curso actual: al tocarlo ya está
  const cursos = consultaMapa.data?.cursos;
  useEffect(() => {
    if (!perfilId || cursoElegido !== null || !cursos?.length) return;
    const actual = cursos.find((c) => c.desbloqueado && !c.completado) || cursos.find((c) => c.desbloqueado);
    if (!actual) return;
    queryClient.prefetchQuery({
      queryKey: ['mapa', perfilId, actual.id],
      queryFn: () => leccionesService.obtenerMapa(perfilId, actual.id),
    });
  }, [cursos, cursoElegido, perfilId, queryClient]);

  const cerrarBienvenida = useCallback(() => {
    setBienvenida(false);
    // Para que no vuelva a aparecer si la pantalla se vuelve a montar con los mismos parámetros
    navigation.setParams({ bienvenida: false });
  }, [navigation]);

  const volverACursos = useCallback(() => {
    setCursoElegido(null);
  }, []);

  // Al terminar un curso, la pantalla de la lección pide volver a la lista de cursos
  const verCursos = route?.params?.verCursos;
  useEffect(() => {
    if (!verCursos) return;
    setCursoElegido(null);
    navigation.setParams({ verCursos: false });
  }, [verCursos, navigation]);

  // "Continuar con el curso" (en Progreso) pide entrar directo a los ejercicios de ese curso
  const cursoPedido = route?.params?.cursoId;
  useEffect(() => {
    if (!cursoPedido) return;
    setCursoElegido(cursoPedido);
    navigation.setParams({ cursoId: undefined });
  }, [cursoPedido, navigation]);

  // En Android, el botón "atrás" desde los ejercicios vuelve a la lista de cursos
  useEffect(() => {
    if (!cursoElegido) return undefined;
    const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
      volverACursos();
      return true;
    });
    return () => suscripcion.remove();
  }, [cursoElegido, volverACursos]);

  const handleSelectCurso = (curso) => {
    if (!curso.desbloqueado) {
      mostrarAlerta('Curso bloqueado', 'Terminá el curso anterior para desbloquear este.');
      return;
    }
    setCursoElegido(curso.id);
  };

  const handleLeccionPress = useCallback((leccion) => {
    if (leccion.estado === 'bloqueada') {
      mostrarAlerta('Ejercicio bloqueado', 'Completá los ejercicios anteriores para avanzar.');
      return;
    }
    navigation.navigate('Leccion', {
      leccion,
      cursoId: mapa.curso?.id,
      cursoYaCompletado: !!mapa.curso?.completado,
      totalLecciones: mapa.lecciones.length,
      // Para que al terminar se pueda pasar directo al ejercicio siguiente
      lecciones: mapa.lecciones,
    });
  }, [navigation, mapa, mostrarAlerta]);

  // La consulta es por curso (la clave incluye su id): si llegó, el detalle es el del curso elegido
  const cursoListo = cursoElegido !== null && !!mapa.curso;
  const completadas = mapa.lecciones.filter((l) => l.estado === 'completada').length;

  let contenido = null;
  if (cargando) {
    contenido = <View style={styles.centro}><TarjetasSkeleton /></View>;
  } else if (errorMapa) {
    contenido = (
      <View style={styles.centro}>
        <EstadoError mensaje={errorMapa} onReintentar={() => consultaMapa.refetch()} reintentando={consultaMapa.isFetching} />
      </View>
    );
  } else if (cursoElegido === null) {
    contenido = mapa.cursos.length === 0
      ? <View style={styles.centro}><EstadoVacio mensaje="Todavía no hay cursos disponibles. Volvé a fijarte en un rato." /></View>
      : <CourseList cursos={mapa.cursos} onSelect={handleSelectCurso} />;
  } else if (!cursoListo || mapa.lecciones.length === 0) {
    contenido = <View style={styles.centro}><Text style={styles.emptyText}>Este curso todavía no tiene ejercicios cargados.</Text></View>;
  } else {
    contenido = (
      <>
        <Button title="Volver a los cursos" icono="volver" variant="secondary" onPress={volverACursos} style={styles.botonVolver} textStyle={styles.botonVolverTexto} />
        <Text style={styles.progressText}>
          {completadas} de {mapa.lecciones.length} ejercicios completados
          {mapa.curso?.completado ? '  •  ¡Curso terminado!' : ''}
        </Text>
        <CourseMap lecciones={mapa.lecciones} onLeccionPress={handleLeccionPress} />
      </>
    );
  }

  return (
    <Background>

      <View style={[styles.mainContainer, { paddingLeft: Math.max(insets.left, 15), paddingRight: Math.max(insets.right, 15) }]}>
        <HeaderHome
          perfil={perfil}
          cuenta={cuenta}
          curso={cursoListo ? mapa.curso : null}
          onVolver={cursoElegido !== null ? volverACursos : undefined}
          onOpenMenu={() => setIsMenuOpen(true)}
          solicitudesPendientes={solicitudesPendientes}
          onOpenNotificaciones={() => navigation.navigate('Solicitudes')}
        />
        {datosDesactualizados(consultaMapa) && <Text style={styles.textoDesactualizado}>{TEXTO_DATOS_DESACTUALIZADOS}</Text>}
        {contenido}
      </View>

      <SideMenu
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
      {/* Después de la carga y de a uno (primero el permiso): dos modales a la vez no se ven bien */}
      <PermisoMicrofonoModal
        visible={enfocada && !cargando && permisoMicrofono.preguntando}
        onPermitir={permisoMicrofono.permitir}
        onOmitir={permisoMicrofono.omitir}
      />
      <PrimeraCuerdaModal visible={bienvenida && !cargando && permisoMicrofono.resuelto} onCerrar={cerrarBienvenida} />
    </Background>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, padding: 15 },
  botonVolver: { alignSelf: 'flex-start', width: 'auto', minHeight: 40, paddingVertical: 8, paddingHorizontal: 16, marginTop: 0, marginBottom: 6 },
  botonVolverTexto: { fontSize: 14 },
  progressText: { color: '#fff', fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 10 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#fff', fontSize: 16 },
  textoDesactualizado: { color: '#ffd35c', fontSize: 12, textAlign: 'center', marginBottom: 4 },
});
