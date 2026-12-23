// Archivo: src/hooks/microfono/ejercicios/useDeteccionPractica.js
// Escucha el micrófono y evalúa si suena la nota o el acorde pedido.
import { useEffect, useRef, useState } from 'react';
import { useMicrofonoConRuido } from '../captura/useMicrofonoConRuido';
import { crearDetector } from '../../../utils/musica/deteccionSonido';
import { ruidoMedido } from '../../../utils/musica/microfono/ruidoAmbiente';
import { crearContadorIntentos } from '../../../utils/musica/intentos';

// Lo que la pantalla muestra de una lectura. Si no cambió, no hace falta volver a dibujar:
// llega una lectura cada 150 ms y redibujar todo (mástil incluido) pesa en un celular lento.
// Con `esperarSilencio` no aprueba nada: avisa `callado` cuando la guitarra lleva este rato sin sonar
const MS_SILENCIO = 300;

const claveVisible = (l) =>
  l ? [l.hayNota, l.correcta, l.aprobado, l.notaDetectada, l.registro, l.afinacion, l.faltantes?.join(), l.sobrantes?.join(), l.desafinadas?.join()].join('|') : '';

// estado: ver useMicrofono; además 'midiendo' (ver useMicrofonoConRuido)
// lectura: última evaluación, ver crearDetector
// intentosFallidos: cuántas veces sonó algo mal y se dejó sonar (ver intentos.js); vuelve a 0 con otro objetivo
// ultimoFallo: la lectura del último intento fallido (o null), para dar un consejo (ver consejos.js)
// Con seguirAlAprobar el micrófono no se corta al acertar: sirve para encadenar notas
// sin esperar a que el micrófono vuelva a arrancar.
// Con esperarSilencio (entre dos veces del mismo acorde) solo se escucha si la guitarra se calló;
// al volver a false se empieza de cero, así el acorde que siguió sonando no aprueba el siguiente.
export function useDeteccionPractica(objetivo, activo = true, { seguirAlAprobar = false, esperarSilencio = false } = {}) {
  const [lectura, setLectura] = useState(null);
  const [aprobado, setAprobado] = useState(false);
  const [callado, setCallado] = useState(false);
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [ultimoFallo, setUltimoFallo] = useState(null);
  const contador = useRef(null);
  if (!contador.current) contador.current = crearContadorIntentos();
  const esperando = useRef(esperarSilencio);
  esperando.current = esperarSilencio;
  const silencioDesde = useRef(null);
  const calladoActual = useRef(false);

  // Cambia decenas de veces por segundo: no debe provocar renders
  const detector = useRef(null);
  const ultimaClave = useRef('');

  const procesarBuffer = ({ data, sampleRate, channels }) => {
    if (!detector.current) return;
    const resultado = detector.current.agregarBuffer(new Float32Array(data), channels || 1, sampleRate, Date.now());
    if (!resultado) return;
    if (esperando.current) {
      const ahora = Date.now();
      if (resultado.fundamentales?.length) silencioDesde.current = null;
      else if (silencioDesde.current === null) silencioDesde.current = ahora;
      const ya = silencioDesde.current !== null && ahora - silencioDesde.current >= MS_SILENCIO;
      if (ya !== calladoActual.current) {
        calladoActual.current = ya;
        setCallado(ya);
      }
      return;
    }
    // Solo cambia el estado cuando se cuenta un intento nuevo, no en cada lectura
    const intento = contador.current.agregar(resultado, Date.now());
    if (intento.fallo) {
      setUltimoFallo(intento.lectura);
      setIntentosFallidos((n) => n + 1);
    }
    const clave = claveVisible(resultado);
    if (clave === ultimaClave.current) return;
    ultimaClave.current = clave;
    setLectura(resultado);
    if (resultado.aprobado) setAprobado(true);
  };

  // Después de aprobar ya no hace falta el micrófono
  const estado = useMicrofonoConRuido(procesarBuffer, activo && (seguirAlAprobar || !aprobado) && !!objetivo);

  // Otro objetivo es otra nota: se empieza de cero
  useEffect(() => {
    if (!objetivo) detector.current = null;
    else if (detector.current) detector.current.cambiarObjetivo(objetivo);
    // Si ya hay una medición del ruido vigente se usa; si no, se mide al abrir el micrófono (ver useMicrofonoConRuido)
    else detector.current = crearDetector(objetivo, { ruido: ruidoMedido() });
    ultimaClave.current = '';
    setLectura(null);
    setAprobado(false);
    contador.current.reiniciar();
    setIntentosFallidos(0);
    setUltimoFallo(null);
  }, [objetivo]);

  // Al terminar de esperar el silencio, el acorde se escucha de cero
  useEffect(() => {
    silencioDesde.current = null;
    calladoActual.current = false;
    setCallado(false);
    if (esperarSilencio) return;
    if (detector.current && objetivo) detector.current.cambiarObjetivo(objetivo);
    contador.current.reiniciar(); // El intento que venía sonando no sigue en la vez siguiente
    ultimaClave.current = '';
    setLectura(null);
    setAprobado(false);
  }, [esperarSilencio]);

  useEffect(() => {
    if (estado === 'escuchando') {
      // Al empezar a escuchar se toma lo último medido: puede haberse medido recién
      // (antes del ejercicio o al dar el permiso) después de crear el detector
      if (detector.current && objetivo) detector.current = crearDetector(objetivo, { ruido: ruidoMedido() });
      return;
    }
    if (estado !== 'pausado') return;
    // En la pausa se vuelve a medir el ruido: al reanudar, el detector arranca con lo último medido
    if (detector.current && objetivo) detector.current = crearDetector(objetivo, { ruido: ruidoMedido() });
    contador.current.reiniciar();
    ultimaClave.current = '';
    setLectura(null);
  }, [estado]);

  return { estado, lectura, aprobado, callado, intentosFallidos, ultimoFallo };
}
