// Archivo: src/components/leccion/pasos/RitmoStep.js
// Ejercicio de tempo: cuenta, metrónomo (con sonido en Android, visual en iOS) y el resultado.
// Un medidor muestra el volumen del micrófono y un aviso destella con cada golpe que escucha,
// así se ve enseguida si la app está tomando los golpes.
// Los rasgueos seguidos con guitarra (`ritmo.sinPuntaje`) son solo una guía: sin micrófono ni puntaje,
// y al terminar los compases se puede repetir o seguir.
// Si la app pasa a segundo plano o se tapa la pantalla, queda en pausa; al seguir vuelve a empezar la cuenta.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, TouchableOpacity, View } from 'react-native';
import { PasoContenido, PasoLayout } from './PasoLayout';
import { BotonAtras, BotonesPaso, BotonPrincipal, BotonSaltear, BotonSecundario, TEXTO_TERMINAR } from './BotonesPaso';
import { Rasgueo } from '../../canciones/Rasgueo';
import { useRitmo } from '../../../hooks/microfono/ejercicios/useRitmo';
import { useTrasDemora } from '../../../hooks/ui/useTrasDemora';
import { useAutoTerminar } from '../../../hooks/ui/useAutoTerminar';
import { cuentaDelCompas, tramosDeLuces, OPACIDAD_LUZ_APAGADA } from '../../../utils/musica/ritmo/ritmo';
import { AVISO_ABRIENDO_MICROFONO, mensajesDeEjercicio, microfonoCaido } from '../../../utils/musica/microfono/microfono';
import { BotonPermisoMicrofono } from '../practica/BotonPermisoMicrofono';
import { usePermisoMicrofonoGlobal } from '../../../context/permisoMicrofonoBase';
import { COLORES } from '../../../theme/colores';
import { Text } from '../../ui/Texto';
import { FUENTE_TITULO } from '../../../theme/fuentes';

const SEGUNDOS_PARA_SALTEAR = 20;
const MS_DESTELLO = 250;


const TENDENCIA = {
  apura: 'Tendés a apurarte: esperá el pulso, no lo persigas.',
  atrasa: 'Tendés a atrasarte: anticipá apenas cada golpe.',
  parejo: 'Mantuviste el tempo parejo.',
};

const FLECHAS = { D: '↓', U: '↑' };

// El patrón como un rasgueo: las direcciones de la clase o, si no trae, abajo en los números y arriba en las "y"
function rasgueoDelPatron({ nombre, compas, subdivision, patron, direcciones }) {
  return {
    nombre,
    cuenta: cuentaDelCompas(compas, subdivision),
    golpes: patron.map((tocar, i) => (tocar ? FLECHAS[direcciones?.[i]] ?? (i % subdivision === 0 ? '↓' : '↑') : '')),
  };
}

// Una luz por pulso del compás (la del 1, amarilla). Quietas: todas apagadas.
function estiloLuz(i, grande) {
  const tamano = grande ? 40 : 28;
  return [styles.luz, { width: tamano, height: tamano, borderRadius: tamano / 2 }, i === 0 ? styles.luzFuerte : styles.luzActiva];
}

function LucesQuietas({ compas, grande }) {
  return (
    <View style={styles.luces} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: compas }, (_, i) => <View key={i} style={[estiloLuz(i, grande), { opacity: OPACIDAD_LUZ_APAGADA }]} />)}
    </View>
  );
}

// Las luces mientras se toca. Se animan con un loop nativo programado desde el inicio, así se prenden
// en el momento justo aunque JavaScript esté ocupado procesando el micrófono (con un reloj de
// JavaScript se prendían tarde y desparejas, y el alumno seguía un pulso que no era el evaluado).
function LucesPrecisas({ linea, compas, inicio, grande }) {
  const tramos = useMemo(() => tramosDeLuces(linea, compas), [linea, compas]);
  const progreso = useRef(new Animated.Value(1)).current;
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    let animacion = null;
    const esperas = tramos.map((tramo, i) =>
      setTimeout(() => {
        if (animacion) animacion.stop();
        progreso.setValue(0);
        setIndice(i);
        animacion = Animated.loop(
          Animated.timing(progreso, { toValue: 1, duration: tramo.msCiclo, easing: Easing.linear, useNativeDriver: true, isInteraction: false }),
          { iterations: tramo.ciclos },
        );
        animacion.start();
      }, Math.max(0, inicio + tramo.inicio - Date.now())),
    );
    return () => {
      esperas.forEach(clearTimeout);
      if (animacion) animacion.stop();
    };
  }, [tramos, inicio]);

  const opacidades = useMemo(() => tramos[indice].luces.map((curva) => progreso.interpolate(curva)), [tramos, indice]);
  return (
    <View style={styles.luces} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {opacidades.map((opacity, i) => <Animated.View key={i} style={[estiloLuz(i, grande), { opacity }]} />)}
    </View>
  );
}

// Volumen del micrófono y un destello con cada golpe detectado
function Escucha({ nivel, golpesDetectados }) {
  const [destello, setDestello] = useState(false);
  const anterior = useRef(golpesDetectados);
  useEffect(() => {
    if (golpesDetectados <= anterior.current) {
      anterior.current = golpesDetectados;
      return undefined;
    }
    anterior.current = golpesDetectados;
    setDestello(true);
    const espera = setTimeout(() => setDestello(false), MS_DESTELLO);
    return () => clearTimeout(espera);
  }, [golpesDetectados]);

  // Escala logarítmica: un golpe suave también se ve en el medidor
  const ancho = nivel > 0 ? Math.min(100, Math.max(0, (Math.log10(nivel) + 3) * 40)) : 0;
  return (
    <View style={styles.escucha}>
      <Text style={styles.escuchaTexto}>🎤</Text>
      <View style={styles.medidor}><View style={[styles.medidorNivel, { width: `${ancho}%` }]} /></View>
      <Text style={[styles.escuchado, destello && styles.escuchadoActivo]}>{destello ? '¡Te escuché!' : `${golpesDetectados} golpes`}</Text>
    </View>
  );
}

// Un punto por golpe: verde a tiempo, amarillo tocado fuera de tiempo, gris no se escuchó
const MAX_PUNTOS = 40;
function Golpes({ golpes }) {
  if (golpes.length > MAX_PUNTOS) return null;
  return (
    <View
      style={styles.puntosGolpes}
      accessibilityLabel={`${golpes.filter((g) => g.aTiempo).length} a tiempo, ${golpes.filter((g) => !g.aTiempo && g.desfase !== null).length} fuera de tiempo, ${golpes.filter((g) => g.desfase === null).length} sin escuchar`}
    >
      {golpes.map((g, i) => (
        <View key={i} style={[styles.puntoGolpe, g.aTiempo ? styles.puntoATiempo : g.desfase !== null ? styles.puntoFuera : styles.puntoPerdido]} />
      ))}
    </View>
  );
}

function Resultado({ resultado, aprobar, golpesDetectados, conGuitarra }) {
  const necesarios = Math.ceil(resultado.total * aprobar);
  // Si casi no escuchó nada, el problema es el sonido y no el tempo
  const pocoSonido = golpesDetectados < resultado.total / 3;
  return (
    <View style={styles.resultado}>
      <Golpes golpes={resultado.golpes} />
      <Text style={[styles.resultadoTitulo, resultado.aprobado ? styles.ok : styles.casi]}>
        {resultado.aprobado ? '¡Aprobado!' : 'Casi'}  {resultado.aciertos} de {resultado.total} golpes a tiempo
      </Text>
      {pocoSonido ? (
        <Text style={styles.resultadoTexto}>Casi no te escuchamos ({golpesDetectados} golpes). {conGuitarra ? 'Tocá' : 'Aplaudí'} más fuerte o acercá el celular.</Text>
      ) : (
        <>
          {!resultado.aprobado ? <Text style={styles.resultadoTexto}>Necesitás {necesarios} para aprobar. ¡Probá de nuevo!</Text> : null}
          <Text style={styles.resultadoTexto}>{TENDENCIA[resultado.tendencia]}</Text>
          {resultado.desviacionMs !== null ? (
            <Text style={styles.resultadoTexto}>En promedio, tus golpes se separaron ±{resultado.desviacionMs} ms del pulso.</Text>
          ) : null}
          {resultado.deMas > 0 ? <Text style={styles.resultadoTexto}>Hubo {resultado.deMas} golpe{resultado.deMas > 1 ? 's' : ''} de más.</Text> : null}
        </>
      )}
    </View>
  );
}

// `hayMas`: quedan consignas después de esta
export function RitmoStep({ ritmo, onBack, onFinish, finishing, autoTerminar = false, hayMas = false }) {
  const [quiereSonido, setQuiereSonido] = useState(true);
  const puedeSaltear = useTrasDemora(SEGUNDOS_PARA_SALTEAR * 1000);
  const {
    fase, estado, empezar, detener, linea, clicActual, parteActual, parcial, resultado, nivel, golpesDetectados, conSonido, clicDisponible, inicio,
  } = useRitmo(ritmo, { conSonido: quiereSonido });

  const conPatron = ritmo.subdivision > 1 || ritmo.patron.includes(0);
  const rasgueo = useMemo(() => rasgueoDelPatron(ritmo), [ritmo]);
  const clic = clicActual !== null ? linea.clics[clicActual] : null;
  const parte = parteActual !== null ? linea.partes[parteActual].parte : null;
  const enCuenta = fase === 'tocando' && (!clic || clic.cuenta);
  const escuchando = fase === 'preparando' || fase === 'tocando';
  const sinMicrofono = microfonoCaido(estado);
  const { puedePreguntar } = usePermisoMicrofonoGlobal();
  const { sinPuntaje, conGuitarra } = ritmo;
  const accion = conGuitarra ? 'tocá' : 'aplaudí';
  const aprobado = fase === 'terminado' && (sinPuntaje || resultado?.aprobado);

  // Un rasgueo sin puntaje no se termina solo: se elige entre repetir y seguir
  useAutoTerminar(autoTerminar && !sinPuntaje && aprobado, onFinish);

  const bpms = ritmo.etapas.map((e) => e.bpm);
  const tempo = bpms.every((b) => b === bpms[0]) ? `${bpms[0]} BPM` : bpms.join(' → ') + ' BPM';
  const marca = conSonido ? 'clic' : 'luz';

  let estadoTexto;
  if (sinMicrofono) estadoTexto = mensajesDeEjercicio('tus golpes', { puedePreguntar })[estado];
  else if (fase === 'listo') {
    estadoTexto = sinPuntaje
      ? `Tocá "Empezar". Después de ${ritmo.compas} ${marca}s de cuenta, rasgueá siguiendo las flechas.`
      : conPatron
      ? `Tocá "Empezar". Después de ${ritmo.compas} ${marca}s de cuenta, ${accion} en cada parte del patrón que tiene flecha.`
      : `Tocá "Empezar". Después de ${ritmo.compas} ${marca}s de cuenta, ${accion} con cada ${marca}.`;
  } else if (fase === 'preparando') estadoTexto = AVISO_ABRIENDO_MICROFONO;
  else if (fase === 'pausado') estadoTexto = 'En pausa. Tocá "Seguir" y arrancamos de nuevo desde la cuenta.';
  else if (enCuenta) estadoTexto = 'Cuenta: escuchá el pulso, todavía no toques';
  else if (fase === 'tocando') {
    const silencio = clic && !clic.audible ? '  •  🤫 Seguí sin el clic' : '';
    estadoTexto = `${sinPuntaje ? '¡Rasgueá!' : '¡Tocá!'} ${clic?.bpm} BPM${parcial ? `  •  ${parcial.aciertos} de ${parcial.evaluados} a tiempo` : ''}${silencio}`;
  } else if (fase === 'terminado' && sinPuntaje) estadoTexto = '¡Listo! Si te salió parejo, seguí. Si no, repetilo.';

  const principal = (() => {
    if (escuchando) return <BotonSecundario title="Parar" onPress={detener} />;
    if (aprobado) return <BotonPrincipal title={hayMas ? 'Siguiente →' : TEXTO_TERMINAR} onPress={() => onFinish()} loading={finishing} />;
    const titulo = fase === 'terminado' ? 'Reintentar' : fase === 'pausado' ? 'Seguir' : 'Empezar';
    return <BotonPrincipal title={titulo} onPress={empezar} />;
  })();
  const secundario = (() => {
    if (sinPuntaje && aprobado) return <BotonSecundario title="Repetir" onPress={empezar} />;
    if (!aprobado && (puedeSaltear || sinMicrofono)) return <BotonSaltear onFinish={onFinish} finishing={finishing} />;
    return <BotonAtras onPress={onBack} />;
  })();

  return (
    <PasoLayout>
      <PasoContenido style={styles.contenido}>
        <View style={styles.encabezado}>
          <Text style={styles.titulo} numberOfLines={1}>{ritmo.nombre}  •  {tempo}{ritmo.compas !== 4 ? `  •  ${ritmo.compas}/${ritmo.compas === 6 ? 8 : 4}` : ''}</Text>
          {clicDisponible ? (
            <TouchableOpacity
              onPress={() => setQuiereSonido((s) => !s)}
              disabled={escuchando}
              style={styles.sonido}
              accessibilityRole="switch"
              accessibilityState={{ checked: quiereSonido, disabled: escuchando }}
              accessibilityLabel="Sonido del metrónomo"
            >
              <Text style={styles.sonidoTexto}>{quiereSonido ? '🔊 Clic' : '🔇 Solo luces'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {fase === 'tocando' && inicio ? (
          <LucesPrecisas linea={linea} compas={ritmo.compas} inicio={inicio} grande={!conSonido} />
        ) : (
          <LucesQuietas compas={ritmo.compas} grande={!conSonido} />
        )}
        {conPatron ? <View style={styles.patron}><Rasgueo rasgueo={rasgueo} parteActual={fase === 'tocando' && !enCuenta ? parte : null} /></View> : null}
        {ritmo.clicQueDesaparece ? (
          <Text style={styles.aviso}>{conSonido ? 'El clic se calla' : 'La luz se apaga'} un compás de cada dos: seguí tocando a tiempo.</Text>
        ) : null}

        {fase === 'terminado' && resultado ? (
          <Resultado resultado={resultado} aprobar={ritmo.aprobar} golpesDetectados={golpesDetectados} conGuitarra={conGuitarra} />
        ) : (
          <Text style={[styles.estado, sinMicrofono && styles.estadoError]}>{estadoTexto}</Text>
        )}
        {estado === 'sin-permiso' ? <BotonPermisoMicrofono style={styles.btnPermiso} /> : null}
        {escuchando && !sinMicrofono && !sinPuntaje ? <Escucha nivel={nivel} golpesDetectados={golpesDetectados} /> : null}
        {fase === 'listo' ? (
          <Text style={styles.aviso}>
            {sinPuntaje
              ? '🎸 En este ejercicio la app no escucha ni puntúa: seguí las luces y las flechas.'
              : `${conGuitarra ? '🎸 Tocá firme' : '👏 Aplaudí fuerte'}: la app cuenta los golpes de sonido, no las notas. Los sonidos suaves no cuentan.`}
            {!clicDisponible ? ' En iPhone el metrónomo es visual: seguí las luces (el 1 se prende en amarillo).' : ''}
          </Text>
        ) : null}
      </PasoContenido>

      <BotonesPaso>
        {secundario}
        {principal}
      </BotonesPaso>
    </PasoLayout>
  );
}

const styles = StyleSheet.create({
  contenido: { gap: 8 },
  encabezado: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', justifyContent: 'center' },
  titulo: { color: '#fff', fontSize: 15, fontWeight: 'bold', flexShrink: 1 },
  sonido: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.3)' },
  sonidoTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  luces: { flexDirection: 'row', gap: 12, height: 48, alignItems: 'center' },
  luz: {},
  luzActiva: { backgroundColor: '#fff' },
  luzFuerte: { backgroundColor: COLORES.amarillo },
  patron: { width: '100%', maxWidth: 420, alignItems: 'center' },
  aviso: { color: 'rgba(255,255,255,0.8)', fontSize: 12, textAlign: 'center' },
  estado: { color: 'rgba(255,255,255,0.9)', fontSize: 14, textAlign: 'center', paddingHorizontal: 12 },
  estadoError: { color: '#ff9aa5' },
  btnPermiso: { width: 'auto', alignSelf: 'center', minHeight: 40, paddingVertical: 6, marginVertical: 0 },
  escucha: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', maxWidth: 320 },
  escuchaTexto: { fontSize: 14 },
  medidor: { flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden' },
  medidorNivel: { height: '100%', backgroundColor: '#4be07a' },
  escuchado: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 'bold', minWidth: 90, textAlign: 'right' },
  escuchadoActivo: { color: '#4be07a' },
  resultado: { alignItems: 'center', gap: 2, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16 },
  resultadoTitulo: { fontSize: 16, fontWeight: 'bold', fontFamily: FUENTE_TITULO },
  ok: { color: '#4be07a' },
  casi: { color: COLORES.amarillo },
  resultadoTexto: { color: '#fff', fontSize: 13, textAlign: 'center' },
  puntosGolpes: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4, marginBottom: 4, maxWidth: 360 },
  puntoGolpe: { width: 10, height: 10, borderRadius: 5 },
  puntoATiempo: { backgroundColor: '#4be07a' },
  puntoFuera: { backgroundColor: COLORES.amarillo },
  puntoPerdido: { backgroundColor: 'rgba(255,255,255,0.25)' },
});
