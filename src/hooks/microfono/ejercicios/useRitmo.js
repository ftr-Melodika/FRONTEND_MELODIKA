// Archivo: src/hooks/microfono/ejercicios/useRitmo.js
// Un ejercicio de tempo: hace sonar el metrónomo, escucha los golpes por el micrófono y los evalúa.
// El audio se procesa en el celular: no se guarda ni se envía a ningún lado.
// Con `config.sinPuntaje` es solo una guía: no abre el micrófono ni evalúa.
// Si la app pasa a segundo plano o se tapa la pantalla, queda en pausa; al seguir, el intento
// arranca de nuevo desde la cuenta.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useMicrofono } from '../captura/useMicrofono';
import { useAlOcultarse } from '../captura/usePantallaEnfocada';
import { crearRelojDeMuestras } from '../../../utils/musica/microfono/relojMuestras';
import { armarLineaDeTiempo, crearDetectorGolpes, evaluarGolpes, LATENCIA_MAX } from '../../../utils/musica/ritmo/ritmo';

const MS_ANTES_DE_LA_CUENTA = 400; // Desde que el micrófono está listo hasta el primer clic
const MS_RELOJ = 10;
const MS_CLIC_TARDE = 60; // Si el reloj se demoró más que esto, el clic ya no suena (sonaría a destiempo)
const MS_DESPUES = 500; // Se sigue escuchando un poco después del último golpe
const MS_MEDIDOR = 100; // Cada cuánto se actualiza el medidor de volumen en pantalla

// En iOS, mientras el micrófono escucha, expo-audio pone el audio en modo "solo grabación"
// (AVAudioSession .record): no suena nada. Ahí el metrónomo es solo visual mientras se escucha.
const CLIC_CON_MICROFONO = Platform.OS !== 'ios';

// fase: 'listo' | 'preparando' (abriendo el micrófono) | 'tocando' | 'pausado' | 'terminado'
// estado: el del micrófono (ver useMicrofono)
// nivel: volumen del micrófono (0 a 1). golpesDetectados: cuántos golpes escuchó en este intento.
export function useRitmo(config, { conSonido: pedidoConSonido = true } = {}) {
  const clicDisponible = config.sinPuntaje || CLIC_CON_MICROFONO;
  const conSonido = pedidoConSonido && clicDisponible;
  const linea = useMemo(() => armarLineaDeTiempo(config), [config]);
  const [fase, setFase] = useState('listo');
  const [clicActual, setClicActual] = useState(null); // Índice en linea.clics
  const [parteActual, setParteActual] = useState(null); // Índice en linea.partes
  const [parcial, setParcial] = useState(null); // { aciertos, evaluados } mientras se toca
  const [resultado, setResultado] = useState(null); // evaluarGolpes al terminar
  const [nivel, setNivel] = useState(0);
  const [golpesDetectados, setGolpesDetectados] = useState(0);
  const [inicio, setInicio] = useState(null); // Date.now() del primer clic de la cuenta (para animar las luces)

  const clicNormal = useAudioPlayer(require('../../../../assets/sonidos/clic.wav'));
  const clicFuerte = useAudioPlayer(require('../../../../assets/sonidos/clic-fuerte.wav'));

  // Cambian decenas de veces por segundo: no deben provocar renders
  const detector = useRef(null);
  const golpesDelMicrofono = useRef([]); // En el reloj del micrófono (ms)
  const relojMicrofono = useRef(crearRelojDeMuestras());
  const t0 = useRef(0);
  const corriendo = useRef(false); // false apenas se interrumpe, sin esperar al próximo render
  const rebobinado = useRef(null); // El temporizador que rebobina el clic
  const sonido = useRef(conSonido);
  sonido.current = conSonido;

  const procesarBuffer = ({ data, sampleRate, channels }) => {
    if (!detector.current) return;
    const crudo = new Float32Array(data);
    const canales = channels || 1;
    const mono = canales === 1 ? crudo : crudo.filter((_, i) => i % canales === 0);
    // El tiempo de cada muestra sale del reloj del micrófono (ver utils/relojMuestras.js)
    const { inicio } = relojMicrofono.current.agregar(mono.length, sampleRate, Date.now());
    golpesDelMicrofono.current.push(...detector.current.agregar(mono, inicio, sampleRate));
  };

  // Medidor y contador de golpes en pantalla (unas pocas veces por segundo, no en cada buffer)
  useEffect(() => {
    if (fase !== 'preparando' && fase !== 'tocando') return undefined;
    const reloj = setInterval(() => {
      if (!detector.current) return;
      setNivel(Math.round(detector.current.nivel() * 100) / 100);
      setGolpesDetectados(golpesDelMicrofono.current.length);
    }, MS_MEDIDOR);
    return () => clearInterval(reloj);
  }, [fase]);

  const estado = useMicrofono(procesarBuffer, !config.sinPuntaje && (fase === 'preparando' || fase === 'tocando'));

  // Golpes detectados, en ms desde el comienzo de la cuenta (la escala de la línea de tiempo)
  const golpesRelativos = () => golpesDelMicrofono.current.map((t) => relojMicrofono.current.aHoraReal(t) - t0.current);

  const empezar = () => {
    // Se cuenta por volumen, no por notas (ver crearDetectorGolpes). Con el clic sonando se mide
    // solo por debajo del clic, que es agudo; sin clic, todo el sonido.
    // Después de un golpe se ignora lo que llegue antes de la mitad del tiempo hasta el próximo:
    // el eco de un aplauso o una cuerda que sigue sonando pueden parecer más de un golpe
    const separacion = Math.min(...linea.golpes.slice(1).map((g, i) => g.t - linea.golpes[i].t));
    const refractarioMs = Math.min(300, Math.max(70, Number.isFinite(separacion) ? separacion * 0.5 : 70));
    detector.current = config.sinPuntaje ? null : crearDetectorGolpes({ banda: conSonido ? 'bajoClic' : 'todo', refractarioMs });
    // Sin micrófono: que el clic suene por el parlante aunque el iPhone esté en silencio
    if (config.sinPuntaje) setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    golpesDelMicrofono.current = [];
    setGolpesDetectados(0);
    setNivel(0);
    relojMicrofono.current.reiniciar();
    setResultado(null);
    setParcial(null);
    setClicActual(null);
    setParteActual(null);
    setFase('preparando');
  };

  const frenar = (nuevaFase) => {
    corriendo.current = false;
    detector.current = null;
    setClicActual(null);
    setParteActual(null);
    setFase(nuevaFase);
  };
  const detener = () => frenar('listo');

  useAlOcultarse(() => {
    if (fase !== 'preparando' && fase !== 'tocando') return;
    // Sin micrófono no hay nada corriendo (por ejemplo, mientras el celular muestra el cartel del permiso)
    if (fase === 'preparando' && !config.sinPuntaje && estado !== 'iniciando' && estado !== 'escuchando') return;
    frenar('pausado');
  });

  useEffect(() => () => clearTimeout(rebobinado.current), []);

  // Cuando el micrófono ya escucha (o enseguida, si no se usa), arranca la cuenta
  useEffect(() => {
    if (fase !== 'preparando' || (!config.sinPuntaje && estado !== 'escuchando')) return;
    t0.current = Date.now() + MS_ANTES_DE_LA_CUENTA;
    setInicio(t0.current);
    corriendo.current = true;
    setFase('tocando');
  }, [fase, estado]);

  useEffect(() => {
    if (fase !== 'tocando') return undefined;
    let siguienteClic = 0;
    let siguienteParte = 0;

    const tocarClic = (fuerte) => {
      const player = fuerte ? clicFuerte : clicNormal;
      try {
        player.play();
        // Se rebobina después de sonar (dura 35 ms), así el próximo play arranca sin esperar
        rebobinado.current = setTimeout(() => player.seekTo(0).catch(() => {}), 80);
      } catch {
        // Sin sonido el ejercicio sigue con las luces
      }
    };

    const reloj = setInterval(() => {
      const t = Date.now() - t0.current;
      if (t < 0 || !corriendo.current) return;

      let ultimoClic = null;
      while (siguienteClic < linea.clics.length && linea.clics[siguienteClic].t <= t) {
        const clic = linea.clics[siguienteClic];
        if (clic.audible && sonido.current && t - clic.t < MS_CLIC_TARDE) tocarClic(clic.fuerte);
        ultimoClic = siguienteClic;
        siguienteClic++;
      }
      let parteNueva = null;
      while (siguienteParte < linea.partes.length && linea.partes[siguienteParte].t <= t) {
        parteNueva = siguienteParte;
        siguienteParte++;
      }
      if (parteNueva !== null) setParteActual(parteNueva);

      if (ultimoClic !== null) {
        setClicActual(ultimoClic);
        // Resultado parcial: los golpes que ya no pueden recibir un golpe tardío
        const evaluables = linea.golpes.filter((g) => g.t + g.ventana + LATENCIA_MAX < t);
        if (!config.sinPuntaje && evaluables.length) {
          const { aciertos } = evaluarGolpes(evaluables, golpesRelativos(), { aprobar: config.aprobar });
          setParcial({ aciertos, evaluados: evaluables.length });
        }
      }

      if (t > linea.duracion + MS_DESPUES) {
        clearInterval(reloj);
        setResultado(config.sinPuntaje ? null : evaluarGolpes(linea.golpes, golpesRelativos(), { aprobar: config.aprobar }));
        setClicActual(null);
        setParteActual(null);
        detector.current = null;
        setFase('terminado');
      }
    }, MS_RELOJ);

    return () => clearInterval(reloj);
  }, [fase, linea]);

  return { fase, estado, empezar, detener, linea, clicActual, parteActual, parcial, resultado, nivel, golpesDetectados, conSonido, clicDisponible, inicio };
}
