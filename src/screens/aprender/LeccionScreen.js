// Archivo: src/screens/aprender/LeccionScreen.js
import { useState, useContext, useMemo, useRef, useEffect } from 'react';
import { View, StyleSheet, Pressable, Text, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from '../../components/ui/Background';
import { Button } from '../../components/ui/Button';

import { LeccionSidebar } from '../../components/leccion/LeccionSideBar';
import { VideoStep } from '../../components/leccion/pasos/VideoStep';
import { TheoryStep } from '../../components/leccion/pasos/TheoryStep';
import { PracticeStep } from '../../components/leccion/pasos/PracticeStep';
import { FinLeccion } from '../../components/leccion/FinLeccion';
import { IntroPractica } from '../../components/leccion/practica/IntroPractica';
import { MenuPausa } from '../../components/leccion/ventanas/MenuPausa';
import { ModalTerminando } from '../../components/leccion/ventanas/ModalTerminando';
import { VentanaNoMeSale } from '../../components/leccion/cejilla/VentanaNoMeSale';

import { AuthContext } from '../../context/AuthContext';
import { VistaLeccionContext } from '../../context/VistaLeccionContext';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { useRacha } from '../../hooks/useRacha';
import { obtenerSecuencia } from '../../utils/musica/deteccionSonido';
import { obtenerAfinacion, obtenerCancion, obtenerQuiz } from '../../utils/leccion/actividades';
import { obtenerRitmo } from '../../utils/musica/ritmo/ritmo';
import { armarNotasAlAzar, conFormaAprobada, destinoNoMeSale, hayFormaPrevia, obtenerConsignas } from '../../utils/leccion/consignas';
import { usaVistaInmersiva } from '../../utils/leccion/vistaInmersiva';
import { AVISO_RACHA_FALLIDA, cierreDeLeccion, estadoAlTerminar as estadoDeLeccionAlTerminar } from '../../utils/leccion/cierreLeccion';
import { useRuidoAmbiente } from '../../hooks/microfono/useRuidoAmbiente';
import { useServicioRacha, useServicioLecciones } from '../../hooks/useServicios';
import { AvisoSaltear } from '../../components/leccion/ventanas/AvisoSaltear';
import { MOTIVO_NO_ME_SALIO } from '../../utils/leccion/cursos';
import { COLORES } from '../../theme/colores';
import { CapaTutorial } from '../../components/tutorial/CapaTutorial';
import { ConsejoPausa } from '../../components/tutorial/ConsejoPausa';
import { useTutorialEnLeccion } from '../../hooks/tutorial/useTutorialEnLeccion';
import { useConsejoPausa } from '../../hooks/tutorial/useConsejoPausa';

// Texto por defecto de la barra lateral según el tipo de paso
// Mientras la práctica no avise otra cosa: no se ofrece saltear abajo y el menú no lo bloquea
const SIN_SALTEO = { disponible: false, menuBloqueado: false };

const INSTRUCCION_POR_DEFECTO = {
  video: 'Mirá la técnica que usa el profe en el video antes de agarrar la guitarra.',
  teoria: 'Leé la teoría con atención. Acordate que la cuerda más fina es la 1ra.',
  practica: '¡A tocar! Posicioná tus dedos exactamente como marca el mástil.',
  quiz: 'Leé cada pregunta y elegí la respuesta correcta. Si hay una imagen, mirala con atención.',
  afinacion: 'Tocá cada cuerda al aire y girá su clavija hasta que la aguja quede en el centro.',
  ritmo: 'Tocá Empezar, esperá la cuenta y aplaudí con cada pulso (el clic o la luz). Marcá el pulso con el pie.',
  ritmoGuitarra: 'Tocá Empezar, esperá la cuenta y tocá con cada pulso (el clic o la luz). Marcá el pulso con el pie.',
  cancion: 'Armá cada acorde de la canción. En la última clase vas a tocarla entera, con los acordes avanzando por el mástil.',
  cancionTocar: 'Tocá Empezar y rasgueá cada acorde cuando llegue a la línea amarilla. ¡Es la prueba final del curso!',
};

// Armamos los pasos según lo que traiga la lección: si no tiene video, no mostramos ese paso, etc.
function armarPasos(leccion) {
  const pasos = [];
  if (leccion.videoId) pasos.push('video');
  const hayTraste = leccion.trasteObjetivo !== null && leccion.trasteObjetivo !== undefined;
  const hayPractica = hayTraste || !!obtenerSecuencia(leccion) || !!obtenerQuiz(leccion) || !!obtenerAfinacion(leccion) || !!obtenerRitmo(leccion) || !!obtenerCancion(leccion) || !!obtenerConsignas(leccion) || !!armarNotasAlAzar(leccion.practica);
  // Sin texto de teoría, ese paso solo mostraría un mensaje genérico: si hay práctica, se saltea
  const hayTeoria = !!leccion.textoTeoria || !!leccion.textoDestacado;
  if (hayTeoria || !hayPractica) pasos.push('teoria');
  if (hayPractica) pasos.push('practica');
  return pasos;
}

export function LeccionScreen({ route, navigation }) {
  const rachaService = useServicioRacha();
  const leccionesService = useServicioLecciones();
  // La lección siguiente del mismo curso (Home pasa la lista), para seguir sin volver al mapa
  const lecciones = route.params?.lecciones || [];
  const leccionOriginal = route.params?.leccion || {};
  // Una clase de cambios puede usar la forma de un acorde que el alumno ya aprobó (ver conFormaAprobada)
  const leccion = useMemo(() => conFormaAprobada(leccionOriginal, lecciones), [leccionOriginal, lecciones]);
  const cursoId = route.params?.cursoId ?? leccion.cursoId;

  const pasos = useMemo(() => armarPasos(leccion), [leccion]);
  const [indice, setIndice] = useState(0);
  const [finishing, setFinishing] = useState(false);
  // Si falló el guardado: { mensaje, opciones } para mostrar el error con "Reintentar" (ver ModalTerminando)
  const [errorGuardado, setErrorGuardado] = useState(null);
  // Opciones de un "terminar" (no un saltear) que no se pudo guardar: en la vista inmersiva, que no
  // tiene botones, deja un "Terminar" para reintentar después de cerrar el error
  const [sinGuardar, setSinGuardar] = useState(null);
  // Candado instantáneo: `finishing` (estado) tarda un render en activarse y dos disparos seguidos lo pasan
  const terminandoRef = useRef(false);
  const [instruccionConsigna, setInstruccionConsigna] = useState(null);
  // Vista inmersiva de la práctica: la intro se ve una vez y el menú de pausa se abre al tocar la pantalla
  const [introHecha, setIntroHecha] = useState(false);
  const [pausado, setPausado] = useState(false);
  // Sube cada vez que se toca Reiniciar: PracticeStep vuelve a empezar la consigna en la que estaba
  const [reinicios, setReinicios] = useState(0);
  // Clases de cejilla (practica.noMeSale): la ventana de "¿Te salió?" / "No me sale" ({ etapa, terminada },
  // terminada = ya se completó la práctica) e `intento`: "Seguir intentando" la empieza desde la primera consigna
  const [ventanaCejilla, setVentanaCejilla] = useState(null);
  const [intento, setIntento] = useState(0);
  // Lo que avisa la práctica (ver VistaLeccionContext): si ya se puede saltear y si el menú lo bloquea
  const [salteo, setSalteo] = useState(SIN_SALTEO);
  const [avisoSaltearCerrado, setAvisoSaltearCerrado] = useState(false);
  const [fin, setFin] = useState(null); // { titulo, mensaje, icono, cursoCompletado } al terminar
  // Cómo quedó esta lección, para pasarle la lista al día a la siguiente (null = no cambió)
  const estadoAlTerminar = useRef(null);

  const siguiente = lecciones[lecciones.findIndex((l) => l.id === leccion.id) + 1] || null;

  const { perfil, parchearPerfil } = useContext(AuthContext);
  const perfilId = perfil?.id;
  const { mostrarRacha } = useRacha();
  // La app dibuja hasta el borde: a la derecha pueden estar la cámara o la barra de navegación
  const insets = useSafeAreaInsets();

  const pasoActual = pasos[indice];
  const tipoPractica = obtenerRitmo(leccion)?.conGuitarra ? 'ritmoGuitarra'
    : ['quiz', 'afinacion', 'ritmo'].includes(leccion.practica?.tipo) ? leccion.practica.tipo
    : obtenerCancion(leccion) ? (leccion.practica.fase === 'tocar' ? 'cancionTocar' : 'cancion')
    : 'practica';
  const esUltimo = indice === pasos.length - 1;
  const irAtras = indice > 0 ? () => setIndice(indice - 1) : null;
  const irAdelante = () => setIndice(Math.min(indice + 1, pasos.length - 1));

  // La práctica con mástil ocupa casi toda la pantalla; la intro solo va si es lo primero de la clase
  const inmersiva = pasoActual === 'practica' && usaVistaInmersiva(leccion);
  const mostrarIntro = inmersiva && indice === 0 && !introHecha;
  const jugandoInmersiva = inmersiva && !mostrarIntro && !fin;
  // El ruido del lugar se mide siempre que el alumno no esté tocando ni mirando un video
  const respondiendoPreguntas = pasoActual === 'practica' && tipoPractica === 'quiz';
  useRuidoAmbiente(!finishing && (!!fin || pasoActual === 'teoria' || respondiendoPreguntas || mostrarIntro || (jugandoInmersiva && pausado)));
  const salirDeLaClase = () => (irAtras ? irAtras() : navigation.goBack());
  // Tutorial de bienvenida: los cartelitos de la primera clase y, una sola vez, el consejo de la pausa
  const escenaTutorial = useTutorialEnLeccion(pasoActual);
  const consejoPausa = useConsejoPausa(perfilId, jugandoInmersiva);

  // El botón "atrás" de Android abre la pausa (y la cierra si ya estaba abierta) en vez de salir de golpe
  useEffect(() => {
    if (!jugandoInmersiva) {
      setPausado(false);
      return undefined;
    }
    const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
      setPausado((abierto) => !abierto);
      return true;
    });
    return () => suscripcion.remove();
  }, [jugandoInmersiva]);
  // Con la ventana de la cejilla abierta, la práctica de atrás deja de escuchar
  const enPausa = pausado || !!ventanaCejilla || consejoPausa.visible;
  const vistaInmersiva = useMemo(() => ({ inmersivo: true, pausado: enPausa, informarSalteo: setSalteo }), [enPausa]);
  // El cartelito de saltear va arriba a la izquierda (el título está centrado). Cerrado, vuelve a aparecer en la próxima consigna que se pueda saltear
  useEffect(() => {
    if (!salteo.disponible) setAvisoSaltearCerrado(false);
  }, [salteo.disponible]);

  // Al cambiar de paso o reiniciar la práctica hay que volver a completarla
  useEffect(() => {
    setSinGuardar(null);
  }, [indice, reinicios, intento]);

  // En una clase con varias consignas, cada una puede traer su propia instrucción
  const instruccion =
    (pasoActual === 'practica' && instruccionConsigna) ||
    leccion.instrucciones?.[indice] ||
    INSTRUCCION_POR_DEFECTO[pasoActual === 'practica' ? tipoPractica : pasoActual];

  // Al terminar: 1) registramos la lección (XP) en el backend, 2) chequeamos la racha,
  // 3) actualizamos el perfil en memoria y 4) mostramos el cierre, con el botón para seguir.
  // El frontend NO decide si la racha sube: solo obedece lo que devuelve el backend.
  // Si el alumno salteó la detección (omitida) no suma XP ni sostiene la racha.
  // `noMeSale`: se salteó con el botón "No me sale" (clases con practica.noMeSale), que tiene su propio cierre
  const handleTerminar = async (opciones = {}) => {
    const { omitida = false, noMeSale = false } = opciones;
    if (finishing || terminandoRef.current) return;
    terminandoRef.current = true;
    setErrorGuardado(null);
    setPausado(false);
    setFinishing(true);

    let xpGanada = 0;
    let yaCompletada = false;
    let cursoCompletado = false;
    let conPendientes = false;
    let quedoOmitida = omitida;
    const cambiosPerfil = {};
    // "No me sale" lleva a la clase de cambios: hay que saltear las del medio para que el backend la abra
    const atajo = noMeSale ? destinoNoMeSale(leccion, lecciones) : null;

    try {
      if (perfilId) {
        const motivo = omitida && noMeSale ? MOTIVO_NO_ME_SALIO : null;
        const resultado = await leccionesService.completarLeccion(perfilId, cursoId, leccion.id, { omitida, motivo });
        xpGanada = resultado.xpGanada || 0;
        yaCompletada = resultado.yaCompletada;
        // El backend avisa si el curso está aprobado (se desbloquea el siguiente), aunque ya lo estuviera
        // antes de esta lección. Aprobado con clases salteadas: `cursoCompletado` llega en false.
        const aprobado = resultado.cursoAprobado ?? resultado.cursoCompletado;
        cursoCompletado = !!aprobado && !route.params?.cursoYaCompletado;
        conPendientes = cursoCompletado && resultado.cursoCompletado === false;
        quedoOmitida = resultado.omitida === true;
        // Pidió saltear una lección ya completada: el backend no cambia nada
        if (omitida && resultado.omitida === false && xpGanada === 0) yaCompletada = true;
        // En orden: el backend solo deja completar una clase si la anterior ya está completada
        const salteadas = atajo?.aSaltear.filter((l) => l.id !== leccion.id) ?? [];
        if (salteadas.length) await leccionesService.saltearLecciones(perfilId, cursoId, salteadas.map((l) => l.id));
        if (resultado.xpTotal !== null && resultado.xpTotal !== undefined) {
          cambiosPerfil.xp = Number(resultado.xpTotal);
        }
      }
    } catch (error) {
      terminandoRef.current = false;
      setFinishing(false);
      setErrorGuardado({ mensaje: error.message, opciones });
      if (!omitida) setSinGuardar(opciones);
      return;
    }

    let rachaFallo = false;
    if (perfilId && !omitida) {
      const racha = await rachaService.chequearRacha(perfilId);
      rachaFallo = racha?.error === true;
      if (racha?.exito !== false && racha?.rachaActual !== undefined) {
        cambiosPerfil.racha = racha.rachaActual;
      }
      if (racha?.mostrarAnimacion) {
        mostrarRacha(racha.rachaAnterior, racha.rachaActual);
      }
    }
    if (Object.keys(cambiosPerfil).length > 0) {
      await parchearPerfil(cambiosPerfil);
    }

    setFinishing(false);
    // Si la racha no se pudo actualizar (sin conexión, por ejemplo), se avisa en el cierre
    const avisoRacha = rachaFallo ? AVISO_RACHA_FALLIDA : '';
    estadoAlTerminar.current = estadoDeLeccionAlTerminar({ quedoOmitida, omitida });
    const cierre = cierreDeLeccion({
      quedoOmitida, noMeSale, acordeDestino: atajo?.acorde ?? null, yaCompletada, cursoCompletado, conPendientes, xpGanada, avisoRacha,
      xpLeccion: leccion.xp,
      acordePrevio: hayFormaPrevia(leccion, lecciones) ? leccion.practica.formaAprendida.acorde : null,
    });
    setFin({ ...cierre, atajo });
  };

  // En las clases de cejilla, terminar la práctica primero pregunta si salió (un saltear sigue directo)
  const esCejilla = leccion.practica?.noMeSale === true;
  const alTerminarPractica = (opciones) => {
    if (!esCejilla || opciones?.omitida) return handleTerminar(opciones);
    setPausado(false);
    setVentanaCejilla((abierta) => (abierta ? { ...abierta, terminada: true } : { etapa: 'pregunta', terminada: true }));
    return undefined;
  };
  const cerrarVentanaYTerminar = (opciones) => {
    setVentanaCejilla(null);
    handleTerminar(opciones);
  };
  const seguirIntentando = () => {
    if (ventanaCejilla?.terminada) setIntento((n) => n + 1);
    setVentanaCejilla(null);
  };
  const ventanaNoMeSale = ventanaCejilla ? (
    <VentanaNoMeSale
      etapa={ventanaCejilla.etapa}
      onMeSalio={() => cerrarVentanaYTerminar()}
      onNoMeSalio={() => setVentanaCejilla((abierta) => ({ ...abierta, etapa: 'opciones' }))}
      onSeguirDespues={() => cerrarVentanaYTerminar({ omitida: true, noMeSale: true })}
      onSeguirIntentando={seguirIntentando}
    />
  ) : null;

  // El error de guardado y sus botones, para las dos capas de ModalTerminando (vista normal e inmersiva)
  const propsErrorGuardado = {
    error: errorGuardado?.mensaje ?? null,
    onReintentar: () => handleTerminar(errorGuardado?.opciones),
    onCerrar: () => setErrorGuardado(null),
  };

  // Reemplaza la pantalla: "Atrás" vuelve al curso, no a la lección anterior
  const irASiguiente = () => {
    const cambio = estadoAlTerminar.current;
    // La lista que se trajo de Home no sabe lo que se acaba de completar (ni lo que salteó "No me sale")
    const salteadas = new Set(fin?.atajo?.aSaltear.map((l) => l.id));
    const alDia = lecciones.map((l) => {
      if (l.id === leccion.id) return cambio ? { ...l, ...cambio } : l;
      if (salteadas.has(l.id)) return { ...l, estado: 'completada', omitida: true };
      return l.id === fin?.atajo?.destino.id && l.estado === 'bloqueada' ? { ...l, estado: 'disponible' } : l;
    });
    navigation.replace('Leccion', {
      ...route.params,
      leccion: fin?.atajo ? alDia.find((l) => l.id === fin.atajo.destino.id) : siguiente,
      lecciones: alDia,
      cursoYaCompletado: !!route.params?.cursoYaCompletado || !!fin?.cursoCompletado,
    });
  };

  if (fin) {
    return (
      <Background>
        <View style={[styles.horizontalContainer, { paddingRight: Math.max(insets.right, 15) }]}>
          <FinLeccion
            titulo={fin.titulo}
            mensaje={fin.mensaje}
            icono={fin.icono}
            siguiente={fin.atajo?.destino ?? siguiente}
            onSiguiente={irASiguiente}
            onVolver={fin.cursoCompletado ? () => navigation.popTo('Home', { verCursos: true }) : () => navigation.goBack()}
            textoVolver={fin.cursoCompletado ? 'Volver a los cursos' : 'Volver al curso'}
          />
        </View>
      </Background>
    );
  }

  if (mostrarIntro) {
    return (
      <Background>
        <View style={[styles.horizontalContainer, { paddingLeft: Math.max(insets.left, 15), paddingRight: Math.max(insets.right, 15) }]}>
          <IntroPractica
            titulo={leccion.titulo}
            xp={leccion.xp}
            instruccion={instruccion}
            onEmpezar={() => setIntroHecha(true)}
            onVolver={salirDeLaClase}
          />
        </View>
      </Background>
    );
  }

  // Las clases de una forma difícil (practica.noMeSale) tienen a la vista "No me sale", que abre la ventana
  const botonNoMeSale = esCejilla && !enPausa ? (
    <Button
      title="No me sale"
      variant="secondary"
      tamano="chico"
      onPress={() => setVentanaCejilla({ etapa: 'opciones', terminada: false })}
      loading={finishing}
      style={[styles.noMeSale, { left: Math.max(insets.left, 15) }]}
      textStyle={styles.noMeSaleTexto}
    />
  ) : null;

  if (jugandoInmersiva) {
    const instruccionCorta = instruccionConsigna || leccion.instrucciones?.[indice] || null;
    return (
      <Background>
        <VistaLeccionContext.Provider value={vistaInmersiva}>
          {/* Tocar cualquier parte abre la pausa; los botones de adentro (carteles) siguen andando */}
          <Pressable
            style={[styles.inmersivo, { paddingLeft: Math.max(insets.left, 15), paddingRight: Math.max(insets.right, 15) }]}
            onPress={() => { if (!finishing) setPausado(true); }}
            accessible={false}
          >
            <View style={styles.cabeceraInmersiva} pointerEvents="none">
              <Text style={styles.tituloInmersivo} numberOfLines={1}>{leccion.titulo || 'Lección'}</Text>
              {instruccionCorta ? <Text style={styles.instruccionInmersiva} numberOfLines={2}>{instruccionCorta}</Text> : null}
            </View>
            <View style={styles.zonaInmersiva}>
              <PracticeStep
                key={intento}
                reinicio={reinicios}
                leccion={leccion}
                onBack={irAtras}
                onFinish={alTerminarPractica}
                finishing={finishing}
                onInstruccion={setInstruccionConsigna}
              />
            </View>
            {/* Pista de que se puede pausar: no se toca, vale toda la pantalla */}
            <View style={[styles.pistaPausa, { right: Math.max(insets.right, 15) }]} pointerEvents="none">
              <View style={styles.barraPausa} />
              <View style={styles.barraPausa} />
            </View>
          </Pressable>
          {botonNoMeSale}
          {/* En la cejilla no: ahí está "No me sale", que también deja seguir y volver después */}
          {salteo.disponible && !esCejilla && !enPausa && !avisoSaltearCerrado && !sinGuardar && !finishing ? (
            <AvisoSaltear
              onSaltear={() => handleTerminar({ omitida: true })}
              onCerrar={() => setAvisoSaltearCerrado(true)}
              saltando={finishing}
              left={Math.max(insets.left, 15)}
            />
          ) : null}
          {sinGuardar && !errorGuardado && !pausado ? (
            <Button
              title="Terminar"
              onPress={() => handleTerminar(sinGuardar)}
              loading={finishing}
              style={[styles.terminarPendiente, { right: Math.max(insets.right, 15) }]}
              textStyle={styles.noMeSaleTexto}
            />
          ) : null}
          {pausado ? (
            <MenuPausa
              onReanudar={() => setPausado(false)}
              onReiniciar={() => { setPausado(false); setReinicios((n) => n + 1); }}
              onVolver={() => { setPausado(false); salirDeLaClase(); }}
              onSaltear={() => handleTerminar({ omitida: true })}
              saltando={finishing}
              salteoBloqueado={salteo.menuBloqueado}
            />
          ) : null}
          {ventanaNoMeSale}
          {consejoPausa.visible ? <ConsejoPausa onCerrar={consejoPausa.cerrar} /> : null}
          <ModalTerminando visible={finishing} {...propsErrorGuardado} />
        </VistaLeccionContext.Provider>
      </Background>
    );
  }

  return (
    <Background>
      <View style={[styles.horizontalContainer, { paddingRight: Math.max(insets.right, 15) }]}>

        <LeccionSidebar
          leccion={leccion}
          paso={indice + 1}
          totalPasos={pasos.length}
          instruccion={instruccion}
        />

        <View style={styles.mainContent}>
          {pasoActual === 'video' && (
            <VideoStep
              videoId={leccion.videoId}
              onNext={esUltimo ? handleTerminar : irAdelante}
            />
          )}

          {pasoActual === 'teoria' && (
            <TheoryStep
              textoPrincipal={leccion.textoTeoria || leccion.descripcion || 'Prestá atención a la explicación y practicá a tu ritmo.'}
              textoDestacado={leccion.textoDestacado}
              onBack={irAtras}
              onNext={esUltimo ? handleTerminar : irAdelante}
              esUltimo={esUltimo}
              finishing={finishing}
            />
          )}

          {pasoActual === 'practica' && (
            <PracticeStep
              key={intento}
              leccion={leccion}
              onBack={irAtras}
              onFinish={alTerminarPractica}
              finishing={finishing}
              onInstruccion={setInstruccionConsigna}
            />
          )}
        </View>

      </View>
      {ventanaNoMeSale}
      <CapaTutorial escena={escenaTutorial} />
      <ModalTerminando visible={finishing} {...propsErrorGuardado} />
    </Background>
  );
}

const styles = StyleSheet.create({
  horizontalContainer: { flex: 1, flexDirection: 'row', padding: 15, gap: 15 },
  // Eliminamos alignItems: 'center' para evitar que los steps colapsen
  mainContent: { flex: 1, justifyContent: 'center' },
  // Vista inmersiva: título centrado arriba y la práctica ocupa el resto
  inmersivo: { flex: 1, paddingVertical: 10 },
  cabeceraInmersiva: { alignItems: 'center', paddingHorizontal: 40, gap: 2 },
  tituloInmersivo: { color: '#fff', fontSize: 20, fontFamily: FUENTE_TITULO, fontWeight: 'bold', textAlign: 'center' },
  instruccionInmersiva: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textAlign: 'center' },
  zonaInmersiva: { flex: 1, justifyContent: 'center' },
  // Abajo a la izquierda, fuera de la zona que abre la pausa
  noMeSale: { position: 'absolute', bottom: 12, width: 'auto', paddingVertical: 8, paddingHorizontal: 16 },
  noMeSaleTexto: { fontSize: 14 },
  // Abajo a la derecha: solo si falló el guardado
  terminarPendiente: { position: 'absolute', bottom: 12, width: 'auto', minHeight: 44, paddingVertical: 8, paddingHorizontal: 24, marginVertical: 0, backgroundColor: COLORES.violeta },
  pistaPausa: { position: 'absolute', top: 14, flexDirection: 'row', gap: 3, opacity: 0.35 },
  barraPausa: { width: 4, height: 14, borderRadius: 2, backgroundColor: '#fff' },
});
