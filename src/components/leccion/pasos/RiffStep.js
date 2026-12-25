// Archivo: src/components/leccion/pasos/RiffStep.js
// El riff en movimiento: las notas avanzan de derecha a izquierda sobre las cuerdas, en cuadrados
// con el número de traste, y hay que tocar cada una cuando pasa por la línea amarilla (ver RiffMastil).
// Si se erra mucho, el mástil se frena y vuelve a donde se empezó a errar. Si se traba siempre en el
// mismo acorde (o nota), se abre la práctica de ese acorde y, al hacerla bien, sigue desde ahí.
// En modo zurdo (ver useZurdo) el mástil se ve espejado: la línea queda a la derecha y las notas
// avanzan hacia la derecha. Los textos se vuelven a dar vuelta para que se lean.
// En las canciones avanzan acordes: un rectángulo con el nombre (cifrado americano) que cubre las
// cuerdas que se tocan. Detrás vienen los golpes del rasgueo, más transparentes y con su flecha,
// en el tiempo en que se tocan: son una guía, lo que se evalúa es el acorde.
//
// Dos vistas (ver VistaLeccionContext):
// - normal (la sección Canciones): título, botones Empezar / Parar y textos de estado.
// - inmersiva (las clases): sin botones. El riff arranca solo, el mástil ocupa casi toda la pantalla,
//   el resultado sale en un cartel sobre el mástil y el menú de pausa lo abre LeccionScreen.
//   Al pausar el riff se frena donde estaba y, al reanudar, sigue desde ahí (un instante antes, para ver venir las notas).
// En las dos, si la app pasa a segundo plano o se tapa la pantalla, queda en pausa hasta tocar para seguir.
// En la vista normal, al volver aparece el menú de pausa (seguir, reiniciar o salir).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet, useWindowDimensions, View } from 'react-native';
import { PROPS_CORTINA, colorCortina } from '../../../theme/cortina';
import { Button } from '../../ui/Button';
import { Icono } from '../../icono/Icono';
import { PracticaConDeteccion } from '../practica/PracticaConDeteccion';
import { PasoContenido, PasoLayout } from './PasoLayout';
import { BotonAtras, BotonesPaso, BotonPrincipal, BotonSaltear, BotonSecundario, TEXTO_TERMINAR } from './BotonesPaso';
import { RiffMastil } from '../mastil/RiffMastil';
import { SwitchVelocidad } from '../practica/SwitchVelocidad';
import { AvisoRiff, CartelRiff } from '../practica/CartelRiff';
import { MenuPausa } from '../ventanas/MenuPausa';
import { SinAcordes } from '../practica/SinAcordes';
import { useRiff } from '../../../hooks/microfono/ejercicios/useRiff';
import { useTrasDemora } from '../../../hooks/ui/useTrasDemora';
import { useAppActiva } from '../../../hooks/ui/useAppActiva';
import { useInformarSalteo } from '../../../hooks/ui/useInformarSalteo';
import { useAutoTerminar } from '../../../hooks/ui/useAutoTerminar';
import { estilosZurdo, useZurdo } from '../../../hooks/useZurdo';
import { VISTA_NORMAL, VistaLeccionContext, useVistaLeccion } from '../../../context/VistaLeccionContext';
import { nombreDeMidi } from '../../../utils/musica/deteccionSonido';
import { APROBAR, secuenciaDePractica } from '../../../utils/musica/ritmo/riff';
import { ALTO_MASTIL_BASE, medidasDelMastil } from '../../../utils/musica/ritmo/medidasRiff';
import { AVISO_MIDIENDO } from '../../../utils/musica/microfono/medicionPrevia';
import { AVISO_ABRIENDO_MICROFONO, mensajesDeEjercicio, microfonoCaido } from '../../../utils/musica/microfono/microfono';
import { BotonPermisoMicrofono } from '../practica/BotonPermisoMicrofono';
import { usePermisoMicrofonoGlobal } from '../../../context/permisoMicrofonoBase';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';
import { FUENTE_TITULO } from '../../../theme/fuentes';

const PROPORCION_ALTO_INMERSIVO = 0.58; // Del alto de la pantalla
const ALTO_INMERSIVO_MAXIMO = 320;
const SEGUNDOS_PARA_SALTEAR = 20;
const MS_FESTEJO_PRACTICA = 1200; // Lo que se ve el "¡Bien!" de la práctica antes de volver a tocar
const MS_SUGERENCIA_INICIO = 4000; // Lo que se ve la sugerencia de velocidad lenta al empezar
const MS_RECORDATORIO = 4500; // Y el recordatorio después de errar muchas seguidas


// La práctica de un acorde (o nota) donde se trabó: cuerda por cuerda y después entero.
// Al hacerla bien vuelve sola a la canción; también se puede volver sin terminarla.
function ModalPractica({ nota, onVolver }) {
  const secuencia = useMemo(() => secuenciaDePractica(nota), [nota]);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!listo) return undefined;
    const espera = setTimeout(onVolver, MS_FESTEJO_PRACTICA);
    return () => clearTimeout(espera);
  }, [listo]);

  const esAcorde = nota.tipo === 'acorde';
  const nombre = esAcorde ? nota.nombre : secuencia[0].nombre;
  return (
    // La práctica aparte tiene sus propios botones, aunque la clase sea inmersiva
    <VistaLeccionContext.Provider value={VISTA_NORMAL}>
      <View style={styles.tarjetaPractica}>
        <Text style={styles.tituloPractica}>Practiquemos {esAcorde ? `el acorde ${nombre}` : `la nota ${nombre}`}</Text>
        <Text style={styles.ayudaPractica}>
          {listo
            ? '¡Bien! Volvemos a la canción…'
            : esAcorde
              ? 'Te trabaste acá. Tocá cada cuerda por separado y después el acorde completo.'
              : 'Te trabaste acá. Tocá esta nota y seguimos.'}
        </Text>
        <PracticaConDeteccion
          secuencia={secuencia}
          permitirSaltear={false}
          textoAtras="Volver a la canción"
          onBack={onVolver}
          textoFinal="Seguir tocando"
          onFinish={onVolver}
          onCompletar={() => setListo(true)}
        />
      </View>
    </VistaLeccionContext.Provider>
  );
}

// Arriba del mástil en la vista inmersiva: el tempo, la velocidad y cuánto se lleva acertado
function BarraDeAciertos({ aciertos, total }) {
  const avance = total > 0 ? Math.min(1, aciertos / total) : 0;
  return (
    <View style={styles.aciertos} accessibilityLabel={`${aciertos} de ${total} acertados`}>
      <View style={styles.aciertosBarra}>
        <View style={[styles.aciertosRelleno, { width: `${Math.round(avance * 100)}%` }]} />
      </View>
      <Text style={styles.aciertosTexto}>{aciertos}/{total}</Text>
    </View>
  );
}

// Un riff sin notas (una canción sin acordes conocidos) no se puede tocar: se avisa en vez de armarlo
export function RiffStep(props) {
  if (props.riff.notas.length) return <RiffEnMarcha {...props} />;
  const { onBack, onFinish, finishing, permitirSaltear = true } = props;
  return <SinAcordes onBack={onBack} onFinish={onFinish} finishing={finishing} permitirSaltear={permitirSaltear} />;
}

// Fuera de una lección (en Canciones) no hay XP: se cambia el texto final y no se ofrece saltear.
// Con `velocidades` (y `velocidad` + `onCambiarVelocidad`) hay un interruptor de velocidad siempre a la vista
// (lenta / original). Se sugiere la lenta antes de empezar y se vuelve a sugerir si se erra muchas veces seguidas.
function RiffEnMarcha({
  riff, onBack, onFinish, finishing, textoFinal = TEXTO_TERMINAR, permitirSaltear = true, autoTerminar = false,
  velocidad, velocidades, onCambiarVelocidad,
  // Si se indica, solo cuenta como aprobado a esa velocidad: en otras es práctica y se ofrece pasar a esa
  velocidadParaAprobar,
  // Avisa el resumen ({ total, aciertos, aprobado }) cada vez que se toca el riff hasta el final
  onTerminado,
}) {
  const { inmersivo, pausado } = useVistaLeccion();
  const { height } = useWindowDimensions();
  const alto = inmersivo ? Math.min(ALTO_INMERSIVO_MAXIMO, Math.max(ALTO_MASTIL_BASE, Math.round(height * PROPORCION_ALTO_INMERSIVO))) : ALTO_MASTIL_BASE;
  const medidas = useMemo(() => medidasDelMastil(alto), [alto]);
  const puedeSaltear = useTrasDemora(SEGUNDOS_PARA_SALTEAR * 1000);
  const [recordar, setRecordar] = useState(false);
  const alPrincipio = !useTrasDemora(MS_SUGERENCIA_INICIO);
  const { fase, estado, interrumpido, empezar, detener, pausar, reanudar, recorrido, tramo, resultados, resumen, retrocesos, practica, volverDePracticar } = useRiff(riff);
  const pxPorMs = medidas.pxPorPulso / riff.msPulso;
  const espejo = useZurdo() ? estilosZurdo.espejo : null;

  // El menú de pausa se abre recién con la app otra vez en pantalla: una ventana abierta mientras la app
  // está en segundo plano puede quedar invisible y trabar los toques
  const appActiva = useAppActiva();
  const sinMicrofono = microfonoCaido(estado);
  const { puedePreguntar } = usePermisoMicrofonoGlobal();
  const mensajeMicrofono = sinMicrofono ? mensajesDeEjercicio('tus notas', { puedePreguntar })[estado] : null;
  const botonPermiso = estado === 'sin-permiso' ? <BotonPermisoMicrofono style={styles.btnPermiso} /> : null;
  const enMarcha = fase === 'preparando' || fase === 'tocando' || fase === 'retrocediendo' || fase === 'practicando';
  const superado = fase === 'terminado' && resumen.aprobado;
  // Practicando más lento no se aprueba la clase: se pasa a la velocidad que sí la aprueba
  const soloPractica = superado && velocidadParaAprobar !== undefined && velocidad !== velocidadParaAprobar;
  const aprobado = superado && !soloPractica;
  // En la vista inmersiva, "Saltear" se ofrece en un cartelito a los 20 s (ver LeccionScreen)
  useInformarSalteo({ disponible: permitirSaltear && !aprobado && (puedeSaltear || sinMicrofono) });

  // Vista inmersiva: arranca sola al entrar, se frena al pausar y sigue desde ahí al reanudar
  const yaArranco = useRef(false);
  const huboMenu = useRef(false); // El menú de pausa estaba abierto en la vuelta anterior
  useEffect(() => {
    if (!inmersivo) return;
    if (pausado) {
      huboMenu.current = true;
      pausar(); // No hace nada si no hay un riff en marcha
      return;
    }
    const cerroElMenu = huboMenu.current;
    huboMenu.current = false;
    if (fase === 'pausado') {
      // Si lo frenó la app (segundo plano, otra pantalla), sigue solo cuando la persona toca
      if (!interrumpido || cerroElMenu) reanudar();
      return;
    }
    if (fase === 'listo' && !yaArranco.current) {
      yaArranco.current = true;
      empezar();
    }
  }, [inmersivo, pausado, fase, interrumpido]);

  useEffect(() => {
    if (fase === 'terminado') onTerminado?.(resumen);
  }, [fase]);

  useAutoTerminar(autoTerminar && aprobado, onFinish);

  // Con la velocidad original y una lenta disponible, se sugiere la lenta: antes de empezar y al errar muchas seguidas
  const sugerirLenta = !!velocidades && velocidad === 1;
  useEffect(() => {
    if (!sugerirLenta || (fase !== 'retrocediendo' && fase !== 'practicando')) return undefined;
    setRecordar(true);
    const espera = setTimeout(() => setRecordar(false), MS_RECORDATORIO);
    return () => clearTimeout(espera);
  }, [fase, sugerirLenta]);
  const textoLenta = velocidades?.[0]?.titulo;
  const sugerencia = !sugerirLenta ? null
    : recordar ? `¿Te cuesta? Probá en ${textoLenta}`
    : alPrincipio ? `Si te cuesta, probalo en ${textoLenta}`
    : null;

  const indiceProxima = resultados.findIndex((r) => r === null);
  const proxima = recorrido.notas[indiceProxima] ?? null;
  const esCancion = riff.notas[0]?.tipo === 'acorde';
  // Cuerdas que se resaltan a la izquierda: las de la próxima nota o acorde
  const cuerdasProximas = fase === 'tocando' && proxima
    ? (proxima.tipo === 'acorde' ? proxima.posiciones.map((pos) => pos.cuerda) : [proxima.cuerda])
    : [];
  const vueltas = recorrido.notas.length / riff.notas.length;
  const elementos = esCancion ? 'acordes' : 'notas';
  const necesarios = Math.ceil(resumen.total * APROBAR);
  const textoVueltas = vueltas === 1 ? '1 vez' : `${vueltas} veces`;

  const mastil = (
    <RiffMastil
      medidas={medidas}
      recorrido={recorrido}
      resultados={resultados}
      indiceProxima={fase === 'tocando' ? indiceProxima : -1}
      tramo={tramo}
      pxPorMs={pxPorMs}
      espejo={espejo}
      cuerdasResaltadas={cuerdasProximas}
    />
  );
  const guia = riff.capo || riff.rasgueo ? (
    <Text style={styles.guia} numberOfLines={2}>
      {[riff.capo ? `Capo en el traste ${riff.capo}` : null, riff.rasgueo ? `Rasgueo: ${riff.rasgueo}` : null].filter(Boolean).join('   •   ')}
    </Text>
  ) : null;
  const modalPractica = (
    <Modal
      visible={!!practica}
      {...PROPS_CORTINA}
      animationType="fade"
      onRequestClose={volverDePracticar}
    >
      <View style={styles.fondoPractica}>
        {practica ? <ModalPractica nota={practica.nota} onVolver={volverDePracticar} /> : null}
      </View>
    </Modal>
  );

  const textoPreparando = estado === 'midiendo' ? AVISO_MIDIENDO : AVISO_ABRIENDO_MICROFONO;

  if (inmersivo) {
    let superposicion = null;
    if (sinMicrofono) {
      superposicion = (
        <CartelRiff texto={mensajeMicrofono} tono="error">
          {botonPermiso}
          {permitirSaltear ? <BotonSaltear onFinish={onFinish} finishing={finishing} enFila={false} /> : null}
        </CartelRiff>
      );
    } else if (fase === 'pausado' && interrumpido) {
      superposicion = (
        <CartelRiff titulo="En pausa" texto="Cuando quieras, seguimos donde estabas.">
          <Button title="Seguir tocando" icono="play" onPress={reanudar} style={styles.btnCartel} />
        </CartelRiff>
      );
    } else if (fase === 'retrocediendo') {
      superposicion = <AvisoRiff texto="↩ Volvamos a donde empezaste a errar" tono="aviso" />;
    } else if (fase === 'preparando') {
      superposicion = <AvisoRiff texto={textoPreparando} />;
    } else if (fase === 'terminado' && soloPractica) {
      superposicion = (
        <CartelRiff titulo="¡Muy bien!" texto={`Acertaste ${resumen.aciertos} de ${resumen.total}. Para aprobar la clase tocalo a velocidad normal.`} tono="bien">
          <Button title="Ahora a velocidad normal →" onPress={() => onCambiarVelocidad(velocidadParaAprobar)} style={styles.btnCartel} />
        </CartelRiff>
      );
    } else if (fase === 'terminado' && aprobado) {
      superposicion = (
        <CartelRiff titulo="¡Muy bien!" texto={`Acertaste ${resumen.aciertos} de ${resumen.total}`} tono="bien">
          {autoTerminar ? null : <Button title={textoFinal} onPress={() => onFinish()} loading={finishing} style={styles.btnCartel} />}
        </CartelRiff>
      );
    } else if (fase === 'terminado') {
      superposicion = (
        <CartelRiff titulo="¡Casi!" texto={`Acertaste ${resumen.aciertos} de ${resumen.total}. Necesitás ${necesarios} para superarlo.`}>
          <Button title="Reintentar" onPress={empezar} style={styles.btnCartel} />
        </CartelRiff>
      );
    }

    return (
      <PasoLayout>
        <PasoContenido style={styles.contenido}>
          <View style={styles.hud}>
            <View style={styles.chip}>
              <Icono nombre="notas" tamano={16} />
              <Text style={styles.chipTexto}>{riff.bpm} BPM</Text>
            </View>
            {velocidades && onCambiarVelocidad ? <SwitchVelocidad opciones={velocidades} valor={velocidad} onCambiar={onCambiarVelocidad} /> : null}
            {fase === 'tocando' || fase === 'pausado' || fase === 'retrocediendo' || fase === 'terminado' ? <BarraDeAciertos aciertos={resumen.aciertos} total={resumen.total} /> : null}
          </View>
          <View style={styles.zonaMastil}>
            {mastil}
            <View style={styles.superposicion} pointerEvents="box-none">{superposicion}</View>
          </View>
          {velocidades ? <View style={styles.zonaSugerencia}>{sugerencia ? <AvisoRiff texto={`💡 ${sugerencia}`} /> : null}</View> : null}
          {guia}
        </PasoContenido>
        {modalPractica}
      </PasoLayout>
    );
  }

  let estadoTexto;
  if (sinMicrofono) estadoTexto = mensajeMicrofono;
  else if (fase === 'listo') {
    estadoTexto = esCancion
      ? `Tocá "Empezar". Los acordes avanzan hacia la ${espejo ? 'derecha' : 'izquierda'}: armá cada uno y rasgueá cuando llegue a la línea amarilla. La progresión se toca ${textoVueltas}.`
      : `Tocá "Empezar". Las notas avanzan hacia la ${espejo ? 'derecha' : 'izquierda'}: tocá cada una cuando llegue a la línea amarilla. El riff se toca ${textoVueltas}.`;
    if (sugerirLenta) estadoTexto += ` Si te cuesta, probalo en ${textoLenta}.`;
  } else if (fase === 'preparando') estadoTexto = textoPreparando;
  else if (fase === 'pausado') estadoTexto = 'En pausa. Tocá "Seguir tocando" para continuar donde estabas.';
  else if (fase === 'retrocediendo') estadoTexto = `↩ Volvamos a donde empezaste a errar${sugerirLenta ? `. ¿Te cuesta? Probá en ${textoLenta}` : ''}`;
  else if (fase === 'practicando') estadoTexto = esCancion ? 'Practiquemos ese acorde un momento' : 'Practiquemos esa nota un momento';
  else if (fase === 'tocando') {
    if (!proxima) estadoTexto = `${resumen.aciertos} ${elementos} acertados`;
    else if (proxima.tipo === 'acorde') estadoTexto = `Próximo acorde: ${proxima.nombre}  •  ${resumen.aciertos} acertados`;
    else estadoTexto = `Próxima: cuerda ${proxima.cuerda}, ${proxima.traste === 0 ? 'al aire' : `traste ${proxima.traste}`} (${nombreDeMidi(proxima.midi)})  •  ${resumen.aciertos} acertadas`;
  } else if (fase === 'terminado') {
    estadoTexto = soloPractica
      ? `¡Muy bien! Acertaste ${resumen.aciertos} de ${resumen.total} ${elementos}. Para aprobar la clase tocalo a velocidad normal.`
      : resumen.aprobado
      ? `¡Muy bien! Acertaste ${resumen.aciertos} de ${resumen.total} ${elementos}.`
      : `Acertaste ${resumen.aciertos} de ${resumen.total} ${elementos}. Para superarlo necesitás ${necesarios}: ¡probá de nuevo!`;
    if (retrocesos > 0) estadoTexto += `  (Volviste atrás ${retrocesos} ${retrocesos === 1 ? 'vez' : 'veces'}.)`;
  }

  const principal = (() => {
    if (enMarcha) return <BotonSecundario title="Parar" onPress={detener} />;
    if (fase === 'pausado') return <BotonPrincipal title="Seguir tocando" onPress={reanudar} />;
    if (soloPractica) return <BotonPrincipal title="Ahora a velocidad normal →" onPress={() => onCambiarVelocidad(velocidadParaAprobar)} />;
    if (aprobado) return <BotonPrincipal title={textoFinal} onPress={() => onFinish()} loading={finishing} />;
    return <BotonPrincipal title={fase === 'terminado' ? 'Reintentar' : 'Empezar'} onPress={empezar} />;
  })();
  const secundario = permitirSaltear && !aprobado && (puedeSaltear || sinMicrofono)
    ? <BotonSaltear onFinish={onFinish} finishing={finishing} />
    : <BotonAtras onPress={onBack} />;

  return (
    <PasoLayout>
      <PasoContenido style={styles.contenido}>
        <View style={styles.encabezado}>
          <Text style={styles.titulo} numberOfLines={1}>{riff.nombre}  •  {riff.bpm} BPM</Text>
          {velocidades && onCambiarVelocidad ? (
            <SwitchVelocidad opciones={velocidades} valor={velocidad} onCambiar={onCambiarVelocidad} />
          ) : null}
        </View>

        {mastil}

        <Text style={[styles.estado, sinMicrofono && styles.estadoError, fase === 'retrocediendo' && styles.estadoRetroceso]}>{estadoTexto}</Text>
        {botonPermiso}
        {guia}
      </PasoContenido>

      <BotonesPaso>
        {secundario}
        {principal}
      </BotonesPaso>

      {modalPractica}
      <Modal visible={fase === 'pausado' && interrumpido && appActiva} {...PROPS_CORTINA} animationType="fade" onRequestClose={onBack}>
        <MenuPausa onReanudar={reanudar} onReiniciar={empezar} onVolver={onBack} />
      </Modal>
    </PasoLayout>
  );
}

const styles = StyleSheet.create({
  contenido: { gap: 8 },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 12 },
  titulo: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  hud: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 10, minHeight: 28 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.35)' },
  chipTexto: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  aciertos: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  aciertosBarra: { width: 150, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  aciertosRelleno: { height: '100%', borderRadius: 4, backgroundColor: '#2fbf5b' },
  aciertosTexto: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  zonaSugerencia: { minHeight: 34, justifyContent: 'center' },
  zonaMastil: { width: '100%', justifyContent: 'center' },
  superposicion: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center' },
  btnCartel: { backgroundColor: COLORES.violeta, minWidth: 220 },
  btnPermiso: { width: 'auto', alignSelf: 'center', minHeight: 40, paddingVertical: 6, marginVertical: 0 },
  guia: { color: 'rgba(255,255,255,0.85)', fontSize: 13, textAlign: 'center', paddingHorizontal: 12 },
  estado: { color: 'rgba(255,255,255,0.9)', fontSize: 14, textAlign: 'center', paddingHorizontal: 12 },
  estadoError: { color: '#ff9aa5' },
  estadoRetroceso: { color: COLORES.amarillo, fontWeight: 'bold' },
  fondoPractica: { flex: 1, backgroundColor: colorCortina('rgba(0,0,0,0.65)'), justifyContent: 'center', alignItems: 'center', padding: 16 },
  tarjetaPractica: { width: '100%', maxWidth: 760, height: '100%', maxHeight: 420, padding: 14, borderRadius: 18, backgroundColor: COLORES.tarjeta, gap: 6 },
  tituloPractica: { color: '#fff', fontSize: 18, fontWeight: 'bold', fontFamily: FUENTE_TITULO, textAlign: 'center' },
  ayudaPractica: { color: 'rgba(255,255,255,0.85)', fontSize: 13, textAlign: 'center' },
});
