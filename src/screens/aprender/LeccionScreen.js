// Archivo: src/screens/aprender/LeccionScreen.js
import { useState, useMemo, useContext, useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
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
import { AvisoSaltear } from '../../components/leccion/ventanas/AvisoSaltear';
import { CapaTutorial } from '../../components/tutorial/CapaTutorial';
import { ConsejoPausa } from '../../components/tutorial/ConsejoPausa';

import { AuthContext } from '../../context/AuthContext';
import { VistaLeccionContext } from '../../context/VistaLeccionContext';
import { FUENTE_TITULO } from '../../theme/fuentes';
import { COLORES } from '../../theme/colores';
import { conFormaAprobada } from '../../utils/leccion/consignas';
import { usaVistaInmersiva } from '../../utils/leccion/vistaInmersiva';
import { armarPasos, tipoDePractica, INSTRUCCION_POR_DEFECTO } from '../../utils/leccion/pasosLeccion';
import { useRuidoAmbiente } from '../../hooks/microfono/captura/useRuidoAmbiente';
import { useCierreLeccion } from '../../hooks/leccion/useCierreLeccion';
import { useVistaInmersiva } from '../../hooks/leccion/useVistaInmersiva';
import { useVentanaCejilla } from '../../hooks/leccion/useVentanaCejilla';
import { useTutorialEnLeccion } from '../../hooks/tutorial/useTutorialEnLeccion';
import { useConsejoPausa } from '../../hooks/tutorial/useConsejoPausa';
import { Text } from '../../components/ui/Texto';

export function LeccionScreen({ route, navigation }) {
  // La lección siguiente del mismo curso (Home pasa la lista), para seguir sin volver al mapa
  const lecciones = route.params?.lecciones || [];
  const leccionOriginal = route.params?.leccion || {};
  // Una clase de cambios puede usar la forma de un acorde que el alumno ya aprobó (ver conFormaAprobada)
  const leccion = useMemo(() => conFormaAprobada(leccionOriginal, lecciones), [leccionOriginal, lecciones]);
  const cursoId = route.params?.cursoId ?? leccion.cursoId;

  const pasos = useMemo(() => armarPasos(leccion), [leccion]);
  const [indice, setIndice] = useState(0);
  const [instruccionConsigna, setInstruccionConsigna] = useState(null);

  const siguiente = lecciones[lecciones.findIndex((l) => l.id === leccion.id) + 1] || null;

  const { perfil } = useContext(AuthContext);
  const perfilId = perfil?.id;
  // La app dibuja hasta el borde: a la derecha pueden estar la cámara o la barra de navegación
  const insets = useSafeAreaInsets();

  const pasoActual = pasos[indice];
  const tipoPractica = tipoDePractica(leccion);
  const esUltimo = indice === pasos.length - 1;
  const irAtras = indice > 0 ? () => setIndice(indice - 1) : null;
  const irAdelante = () => setIndice(Math.min(indice + 1, pasos.length - 1));

  // La práctica con mástil ocupa casi toda la pantalla; la intro solo va si es lo primero de la clase
  const inmersiva = pasoActual === 'practica' && usaVistaInmersiva(leccion);

  // Al terminar se cierra la pausa: `vista` se declara después, pero este callback solo corre más tarde
  const cierre = useCierreLeccion({
    leccion, lecciones, cursoId, cursoYaCompletado: route.params?.cursoYaCompletado, alEmpezar: () => vista.setPausado(false),
  });
  const { handleTerminar, finishing, errorGuardado, setErrorGuardado, sinGuardar, setSinGuardar, fin, estadoAlTerminar } = cierre;

  const vista = useVistaInmersiva({ inmersiva, esPrimero: indice === 0, terminada: !!fin });
  const { mostrarIntro, jugando: jugandoInmersiva, setIntroHecha, pausado, setPausado, reinicios, setReinicios, salteo, setSalteo, avisoSaltearCerrado, setAvisoSaltearCerrado } = vista;
  const cejilla = useVentanaCejilla({ leccion, terminar: handleTerminar, cerrarPausa: () => setPausado(false) });
  const { esCejilla, ventanaCejilla, intento, alTerminarPractica } = cejilla;

  // El ruido del lugar se mide siempre que el alumno no esté tocando ni mirando un video
  const respondiendoPreguntas = pasoActual === 'practica' && tipoPractica === 'quiz';
  useRuidoAmbiente(!finishing && (!!fin || pasoActual === 'teoria' || respondiendoPreguntas || mostrarIntro || (jugandoInmersiva && pausado)));
  const salirDeLaClase = () => (irAtras ? irAtras() : navigation.goBack());
  // Tutorial de bienvenida: los cartelitos de la primera clase y, una sola vez, el consejo de la pausa
  const escenaTutorial = useTutorialEnLeccion(pasoActual, {
    irAPractica: () => {
      const practica = pasos.indexOf('practica');
      if (practica >= 0) setIndice(practica);
    },
    terminada: !!fin,
  });
  const consejoPausa = useConsejoPausa(perfilId, jugandoInmersiva);

  // Con la ventana de la cejilla abierta, la práctica de atrás deja de escuchar
  const enPausa = pausado || !!ventanaCejilla || consejoPausa.visible;
  const vistaInmersiva = useMemo(() => ({ inmersivo: true, pausado: enPausa, informarSalteo: setSalteo }), [enPausa, setSalteo]);

  // Al cambiar de paso o reiniciar la práctica hay que volver a completarla
  useEffect(() => {
    setSinGuardar(null);
  }, [indice, reinicios, intento, setSinGuardar]);

  // En una clase con varias consignas, cada una puede traer su propia instrucción
  const instruccion =
    (pasoActual === 'practica' && instruccionConsigna) ||
    leccion.instrucciones?.[indice] ||
    INSTRUCCION_POR_DEFECTO[pasoActual === 'practica' ? tipoPractica : pasoActual];

  const ventanaNoMeSale = ventanaCejilla ? (
    <VentanaNoMeSale
      etapa={ventanaCejilla.etapa}
      onMeSalio={() => cejilla.cerrarVentanaYTerminar()}
      onNoMeSalio={cejilla.irAOpciones}
      onSeguirDespues={() => cejilla.cerrarVentanaYTerminar({ omitida: true, noMeSale: true })}
      onSeguirIntentando={cejilla.seguirIntentando}
    />
  ) : null;
  const abrirOpciones = cejilla.abrirOpciones;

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
            onVolver={fin.cursoCompletado ? () => navigation.popTo('Cursos', { verCursos: true }) : () => navigation.goBack()}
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
      onPress={abrirOpciones}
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
          onVolver={() => navigation.goBack()}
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
