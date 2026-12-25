// Archivo: src/screens/aprender/CancionScreen.js
// Una canción: acordes, rasgueo, tempo y capo. Se elige entre aprenderla o tocarla:
// - Aprenderla: 1) cada acorde, cuerda por cuerda y después rasgueado; 2) los cambios entre
//   acordes de la canción; 3) tocarla.
// - Tocarla: los acordes avanzan por el mástil y se rasguea cada uno cuando llega a la línea.
import { useContext, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Background } from '../../components/ui/Background';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { ALTO_BOTON_ENCABEZADO } from '../../components/ui/EncabezadoCentrado';
import { Icono } from '../../components/icono/Icono';
import { EstadoError } from '../../components/ui/estados/EstadoError';
import { PracticaConDeteccion } from '../../components/leccion/practica/PracticaConDeteccion';
import { RiffStep } from '../../components/leccion/pasos/RiffStep';
import { Rasgueo } from '../../components/canciones/Rasgueo';
import { DatoCancion, DatoFavorita } from '../../components/canciones/DatoCancion';
import { OpcionesCancion } from '../../components/canciones/OpcionesCancion';
import { DiagramaAcorde } from '../../components/canciones/DiagramaAcorde';
import { AuthContext } from '../../context/AuthContext';
import { useCancion, useFavoritasCanciones } from '../../hooks/useConsultas';
import { useAvisos } from '../../hooks/useAvisos';
import { useAlternarFavorita } from '../../hooks/useAlternarFavorita';
import {
  acordesDeCancion, aprendizajeDeCancion, cuentaDeRasgueo, nivelDeCancion, rasgueosDeCancion,
  OPCIONES_VELOCIDAD, riffDeCancion, VELOCIDADES, estrellasDeResultado,
} from '../../utils/canciones';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { usePedirMicrofono } from '../../hooks/microfono/usePedirMicrofono';
import { useMargenesSeguros } from '../../hooks/ui/useMargenesSeguros';
import { useServicioCanciones } from '../../hooks/useServicios';
import { COLORES } from '../../theme/colores';
import { Text } from '../../components/ui/Texto';

// Los pasos de "Aprenderla"
const PASOS_APRENDER = ['acordes', 'cambios', 'tocar'];
const COLORES_DIVISOR = ['rgba(178,140,255,0)', COLORES.lila, COLORES.violeta, COLORES.lila, 'rgba(178,140,255,0)'];
const TITULO_PASO = { acordes: 'Los acordes', cambios: 'Los cambios', tocar: 'Tocala' };
// Los botones de acordes van siempre en un renglón: si no entran a su tamaño, se achican todos por igual
const ANCHO_ACORDE = 68;
const ALTO_ACORDE = 52;
const LETRA_ACORDE = 19;
const SEPARACION_ACORDES = 10;
const ESCALA_MINIMA_ACORDES = 0.45; // Más chico ya no se lee

export function CancionScreen({ route, navigation }) {
  const cancionesService = useServicioCanciones();
  const { mostrarToast } = useAvisos();
  const margenes = useMargenesSeguros();
  const insets = useSafeAreaInsets(); // Solo para el margen de abajo mientras se practica
  const { perfil } = useContext(AuthContext);
  const id = route.params?.id;
  // Se muestra la que trae la lista (o la guardada en la caché) mientras se pide la versión actual
  // al backend (si alguien cambió el tempo o el rasgueo, se usa lo último)
  const consulta = useCancion(id);
  const deLaLista = route.params?.cancion?.id === id ? route.params.cancion : null;
  const actual = consulta.data ?? deLaLista;
  // Al aprenderla o tocarla queda fija: una respuesta que llega tarde no cambia el ejercicio a mitad
  const [fijada, setFijada] = useState(null);
  const original = fijada ?? actual;
  const [acordeAbierto, setAcordeAbierto] = useState(null);
  // modo: null (la ficha de la canción) | 'aprender' | 'tocar'
  const [modo, setModo] = useState(null);
  // La ficha no escucha: el permiso se pide recién al elegir aprenderla o tocarla
  usePedirMicrofono(modo !== null);
  const [paso, setPaso] = useState(0);
  const [conCapo, setConCapo] = useState(true);
  // Se elige adentro de "Tocala" (x0.5 o x1); cada vez que se entra arranca en la original
  const [velocidad, setVelocidad] = useState(VELOCIDADES.original);
  const [anchoAcordes, setAnchoAcordes] = useState(0);
  const favoritas = useFavoritasCanciones(perfil?.id).data ?? [];
  const alternarFavorita = useAlternarFavorita(perfil?.id);

  // Sin capo, la app espera las notas de las formas tal cual (suena más grave que la grabación)
  const cancion = useMemo(() => (original && !conCapo ? { ...original, capo: 0 } : original), [original, conCapo]);
  const aprendizaje = useMemo(() => (cancion ? aprendizajeDeCancion(cancion) : null), [cancion]);
  const riff = useMemo(() => (cancion ? riffDeCancion(cancion, velocidad) : null), [cancion, velocidad]);
  const rasgueos = useMemo(() => (cancion ? rasgueosDeCancion(cancion) : []), [cancion]);

  const volver = (
    <TouchableOpacity style={styles.volver} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Volver a Canciones">
      <Icono nombre="volver" tamano={18} />
      <Text style={styles.volverTexto}>Canciones</Text>
    </TouchableOpacity>
  );

  if (!original) {
    return (
      <Background>
        <View style={[styles.container, margenes]}>
          <ScreenHeader title="Canción" right={volver} conVolver={false} />
          {consulta.isLoading
            ? <ActivityIndicator color="#fff" size="large" />
            : <EstadoError mensaje={consulta.error?.message || 'No encontramos esta canción.'} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />}
        </View>
      </Background>
    );
  }

  // Al tocarla hasta el final a velocidad original se guardan las estrellas (el backend se queda con el mejor resultado).
  // Si no se pudo guardar se avisa con un cartelito: se vuelve a guardar la próxima vez que se toque.
  const guardarEstrellas = ({ aciertos, total }) => {
    if (velocidad !== VELOCIDADES.original || !perfil?.id) return;
    cancionesService.guardarEstrellas(perfil.id, id, estrellasDeResultado(aciertos, total))
      .catch(() => mostrarToast('No pudimos guardar tus estrellas. Probá de nuevo.', 'error'));
  };

  const entrar = (nuevoModo) => {
    setFijada(original);
    setModo(nuevoModo);
  };

  const salir = () => {
    setFijada(null);
    setModo(null);
    setPaso(0);
    setVelocidad(VELOCIDADES.original);
  };

  if (modo) {
    // Una canción de un solo acorde no tiene cambios que practicar: se saltea ese paso
    const pasos = aprendizaje.cambios.length ? PASOS_APRENDER : PASOS_APRENDER.filter((p) => p !== 'cambios');
    const pasoActual = modo === 'tocar' ? 'tocar' : pasos[paso];
    const siguiente = () => {
      setPaso((p) => p + 1);
      setVelocidad(VELOCIDADES.original);
    };
    const titulo = modo === 'tocar'
      ? `Tocar: ${cancion.titulo}`
      : `Aprender ${cancion.titulo} · ${paso + 1}/${pasos.length} ${TITULO_PASO[pasoActual]}`;
    return (
      <Background>
        <View style={[styles.container, margenes, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <ScreenHeader title={titulo} conVolver={false} />
          {pasoActual === 'acordes' && (
            <PracticaConDeteccion
              key="acordes"
              secuencia={aprendizaje.acordes}
              soloEnsenar
              onBack={salir}
              onFinish={siguiente}
              textoFinal={pasos.includes('cambios') ? 'Siguiente: los cambios →' : 'Siguiente: tocala →'}
              permitirSaltear={false}
            />
          )}
          {pasoActual === 'cambios' && (
            <PracticaConDeteccion
              key="cambios"
              secuencia={aprendizaje.cambios}
              soloEnsenar
              onBack={() => setPaso(0)}
              onFinish={siguiente}
              textoFinal="Siguiente: tocala →"
              permitirSaltear={false}
            />
          )}
          {pasoActual === 'tocar' && (
            <RiffStep
              key={`tocar-${velocidad}-${conCapo}`}
              riff={riff}
              onBack={modo === 'tocar' ? salir : () => setPaso(pasos.length - 2)}
              onFinish={salir}
              textoFinal="¡Listo!"
              permitirSaltear={false}
              velocidad={velocidad}
              velocidades={OPCIONES_VELOCIDAD}
              onCambiarVelocidad={setVelocidad}
              onTerminado={guardarEstrellas}
            />
          )}
        </View>
      </Background>
    );
  }

  const acordes = acordesDeCancion(cancion);
  // Cuánto se achican los acordes para entrar en un renglón (1 = su tamaño normal)
  const anchoNecesario = acordes.length * ANCHO_ACORDE + (acordes.length - 1) * SEPARACION_ACORDES;
  const escala = anchoAcordes > 0 && anchoNecesario > anchoAcordes ? Math.max(ESCALA_MINIMA_ACORDES, anchoAcordes / anchoNecesario) : 1;
  const tamanoAcorde = { width: ANCHO_ACORDE * escala, height: ALTO_ACORDE * escala };

  return (
    <Background>
      <View style={[styles.container, margenes]}>
        <ScreenHeader title={cancion.titulo} right={volver} conVolver={false} />

        {/* Sin scroll: dos columnas con lo justo. Si en una pantalla muy baja no entra, la columna se puede deslizar. */}
        <View style={styles.fila}>
          <ScrollView style={styles.columna} contentContainerStyle={styles.columnaContenido} showsVerticalScrollIndicator={false} bounces={false}>
            <Text style={styles.artista}>{cancion.artista}</Text>
            <View style={styles.datos}>
              <DatoCancion etiqueta="Tempo" valor={`~${original.bpm} BPM`} />
              {original.capo > 0 && <DatoCancion etiqueta="Capo" valor={`Traste ${original.capo}`} />}
              <DatoCancion etiqueta="Nivel" valor={nivelDeCancion(cancion)} />
              {perfil?.id ? <DatoFavorita favorita={favoritas.includes(original.id)} onPress={() => alternarFavorita(original)} /> : null}
            </View>

            <Text style={styles.subtitulo}>Acordes</Text>
            <View style={[styles.acordes, { gap: SEPARACION_ACORDES * escala }]} onLayout={(e) => setAnchoAcordes(e.nativeEvent.layout.width)}>
              {acordes.map((a) => (
                <TouchableOpacity key={a} style={[styles.acorde, tamanoAcorde]} onPress={() => setAcordeAbierto(a)} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel={`Ver cómo se arma ${a}`}>
                  <Text style={[styles.acordeTexto, { fontSize: LETRA_ACORDE * escala }]} numberOfLines={1} adjustsFontSizeToFit>{a}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.subtitulo}>Rasgueo</Text>
            {rasgueos.map((r) => {
              const cuenta = cuentaDeRasgueo(r.patron);
              const compases = r.compases.map((c) => c.acordes.join(' ')).filter((a, i, todos) => todos.indexOf(a) === i).join('  ·  ');
              return (
                <View key={r.patron} style={styles.rasgueo}>
                  {rasgueos.length > 1 && <Text style={styles.rasgueoCompases}>{compases}</Text>}
                  <Rasgueo rasgueo={{ nombre: compases, golpes: r.golpes, cuenta }} />
                </View>
              );
            })}
          </ScrollView>

          {/* La barra que divide las dos columnas: un degradé violeta que se desvanece en las puntas */}
          <LinearGradient colors={COLORES_DIVISOR} style={styles.divisor} />

          <View style={[styles.columna, styles.acciones]}>
            <TouchableOpacity style={styles.eleccion} onPress={() => entrar('aprender')} activeOpacity={0.85} accessibilityRole="button">
              <Text style={styles.eleccionTitulo}>📘 Aprenderla</Text>
              <Text style={styles.eleccionTexto}>Paso a paso, hasta tocarla entera.</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.eleccion} onPress={() => entrar('tocar')} activeOpacity={0.85} accessibilityRole="button">
              <Text style={styles.eleccionTitulo}>🎸 Tocarla</Text>
              <Text style={styles.eleccionTexto}>Directo a tempo, con los acordes en el mástil.</Text>
            </TouchableOpacity>

            {original.capo > 0 && (
              <View style={styles.capo}>
                <Text style={styles.ayuda}>Capo en el traste {original.capo}. Sin capo suena más grave.</Text>
                <OpcionesCancion
                  valor={conCapo}
                  onCambiar={setConCapo}
                  opciones={[{ valor: true, titulo: 'Con capo' }, { valor: false, titulo: 'Sin capo' }]}
                />
              </View>
            )}
          </View>
        </View>
      </View>

      <DiagramaAcorde cancion={cancion} nombre={acordeAbierto} onCerrar={() => setAcordeAbierto(null)} />
    </Background>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', paddingTop: 12 },
  fila: { flex: 1, flexDirection: 'row', gap: 20, paddingBottom: 12 },
  columna: { flex: 1 },
  divisor: { width: 4, borderRadius: 2, marginVertical: 4 },
  columnaContenido: { gap: 10 },
  volver: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: ALTO_BOTON_ENCABEZADO, paddingHorizontal: 12, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.3)' },
  volverTexto: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  artista: { color: 'rgba(255,255,255,0.9)', fontSize: 19, fontWeight: '600' },
  datos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  subtitulo: { color: '#fff', fontSize: 21, fontWeight: 'bold', fontFamily: FUENTE_TITULO, marginTop: 8 },
  ayuda: { color: 'rgba(255,255,255,0.8)', fontSize: 15, lineHeight: 21 },
  acordes: { flexDirection: 'row', overflow: 'hidden' },
  acorde: { paddingHorizontal: 4, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: 'rgba(30,26,92,0.88)', borderWidth: 1.5, borderColor: COLORES.lila },
  acordeTexto: { color: '#fff', fontWeight: 'bold' },
  rasgueo: { gap: 4 },
  rasgueoCompases: { color: 'rgba(255,255,255,0.85)', fontSize: 15, fontWeight: 'bold' },
  acciones: { gap: 12 },
  eleccion: { flex: 1, justifyContent: 'center', padding: 18, borderRadius: 16, backgroundColor: 'rgba(30,26,92,0.88)', borderWidth: 1.5, borderColor: COLORES.lila, gap: 6 },
  eleccionTitulo: { color: '#fff', fontSize: 22, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  eleccionTexto: { color: 'rgba(255,255,255,0.9)', fontSize: 16, lineHeight: 22 },
  capo: { padding: 14, borderRadius: 14, backgroundColor: 'rgba(255,211,92,0.12)', borderWidth: 1, borderColor: 'rgba(255,211,92,0.4)', gap: 6 },
});
