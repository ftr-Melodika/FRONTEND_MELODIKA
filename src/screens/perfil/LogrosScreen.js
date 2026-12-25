// Archivo: src/screens/perfil/LogrosScreen.js
// Los logros se calculan con los datos que ya da el backend (progreso de cursos, xp, racha y
// estrellas de canciones): la lista se arma en utils/logros.js. Tocar un logro abre su detalle.
import { Icono, COLORES_ICONO } from '../../components/icono/Icono';
import { useContext, useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { Background } from '../../components/ui/Background';
import { LoadingModal } from '../../components/ui/estados/LoadingModal';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { DetalleLogroModal } from '../../components/perfil/DetalleLogroModal';
import { AuthContext } from '../../context/AuthContext';
import { useResumen, useCanciones, useEstrellasCanciones, useActualizarAlEnfocar, mensajeError } from '../../hooks/useConsultas';
import { armarLogros, agruparPorCategoria } from '../../utils/logros';
import { estadoDesdeMenu } from '../../utils/navegacion';
import { COLORES } from '../../theme/colores';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { Text } from '../../components/ui/Texto';

const ACENTO_BLOQUEADO = 'rgba(255,255,255,0.25)';

export function LogrosScreen({ navigation }) {
  const margenes = useMargenesSeguros();
  const { perfil } = useContext(AuthContext);
  const consulta = useResumen(perfil?.id);
  const consultaCanciones = useCanciones();
  const consultaEstrellas = useEstrellasCanciones(perfil?.id);
  useActualizarAlEnfocar(consulta);
  useActualizarAlEnfocar(consultaEstrellas);
  const [elegido, setElegido] = useState(null);

  const logros = useMemo(
    () => armarLogros({
      resumen: consulta.data ?? null,
      perfil,
      canciones: consultaCanciones.data ?? [],
      estrellas: consultaEstrellas.data ?? {},
    }),
    [consulta.data, perfil, consultaCanciones.data, consultaEstrellas.data]
  );
  const desbloqueados = logros.filter((l) => l.conseguido).length;
  const loading = consulta.isPending;
  const error = mensajeError(consulta);
  // Sin canciones o sin estrellas, los logros de canciones quedarían en 0 aunque no sea cierto: se avisa
  const fallaronCanciones = !!mensajeError(consultaCanciones) || !!mensajeError(consultaEstrellas);
  const reintentarCanciones = () => {
    if (mensajeError(consultaCanciones)) consultaCanciones.refetch();
    if (mensajeError(consultaEstrellas)) consultaEstrellas.refetch();
  };

  const irA = (pantalla) => {
    setElegido(null);
    // Igual que desde el menú: "atrás" lleva a Inicio
    navigation.reset(estadoDesdeMenu(navigation.getState().routes, pantalla));
  };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title="Logros y recompensas" />

        {/* Sin el progreso no se muestran los logros: se verían todos en 0 como si no hubieras hecho nada */}
        {error ? (
          <View style={styles.centro}>
            <EstadoError mensaje={error} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />
          </View>
        ) : (
        <>
        <Text style={styles.subtitulo}>{desbloqueados} de {logros.length} logros desbloqueados · Tocá uno para ver cómo conseguirlo</Text>
        {fallaronCanciones ? (
          <EstadoError
            mensaje="No pudimos cargar tus canciones: los logros de canciones pueden verse incompletos."
            onReintentar={reintentarCanciones}
            reintentando={consultaCanciones.isFetching || consultaEstrellas.isFetching}
            style={styles.avisoCanciones}
          />
        ) : null}

        <ScrollView contentContainerStyle={styles.lista}>
          {agruparPorCategoria(logros).map((categoria) => (
          <View key={categoria.id}>
          <Text style={styles.categoria} accessibilityRole="header">{categoria.titulo}</Text>
          <View style={styles.grid}>
          {categoria.logros.map((logro) => (
            <TouchableOpacity
              key={logro.id}
              style={[styles.card, !logro.conseguido && styles.cardBloqueada]}
              onPress={() => setElegido(logro)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`${logro.titulo}, ${logro.conseguido ? 'desbloqueado' : 'bloqueado'}. Ver cómo conseguirlo`}
            >
              <Icono nombre={logro.conseguido ? logro.icono : 'candado'} tamano={40} acento={logro.conseguido ? COLORES_ICONO[logro.color] : ACENTO_BLOQUEADO} style={styles.icono} />
              <Text style={styles.titulo} numberOfLines={2}>{logro.titulo}</Text>
              <Text style={styles.descripcion}>{logro.descripcion}</Text>
              <View style={styles.barraBg}>
                <View style={[styles.barraFill, { width: `${logro.porcentaje}%` }]} />
              </View>
              <Text style={styles.contador}>{logro.actual} / {logro.meta}</Text>
            </TouchableOpacity>
          ))}
          </View>
          </View>
          ))}
        </ScrollView>
        </>
        )}
      </View>
      <DetalleLogroModal logro={elegido} onCerrar={() => setElegido(null)} onIr={irA} />
      <LoadingModal visible={loading} text="Buscando tus logros..." />
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, width: '100%' },
  subtitulo: { color: '#fff', fontSize: 14, marginBottom: 12, fontWeight: '600' },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  avisoCanciones: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 0, gap: 12, marginBottom: 10 },
  lista: { gap: 18, paddingBottom: 20 },
  categoria: { color: COLORES.amarillo, fontSize: 16, fontFamily: FUENTE_TITULO, fontWeight: 'bold', marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexGrow: 1, flexBasis: 170, maxWidth: 260, backgroundColor: 'rgba(178,140,255,0.15)', borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: COLORES.lila },
  cardBloqueada: { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.12)' },
  icono: { marginBottom: 6 },
  titulo: { color: '#fff', fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  descripcion: { color: 'rgba(255,255,255,0.65)', fontSize: 12, textAlign: 'center', marginTop: 4, minHeight: 32 },
  barraBg: { width: '100%', height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.35)', marginTop: 8, overflow: 'hidden' },
  barraFill: { height: '100%', backgroundColor: COLORES.verde },
  contador: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4 },
});
