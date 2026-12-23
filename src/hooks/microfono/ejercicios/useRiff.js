// Archivo: src/hooks/microfono/ejercicios/useRiff.js
// El riff en movimiento: lleva el reloj del recorrido, escucha qué nota suena y marca cada nota
// como acertada o errada cuando pasa por la línea. En la primera el recorrido se frena hasta que se
// toque bien y recién ahí avanza a tempo. Si se erra mucho, vuelve atrás; si se traba
// siempre en el mismo acorde (o nota), se frena para practicarlo aparte y después sigue desde ahí.
// En las canciones cada "nota" del recorrido es un acorde (tipo 'acorde', con sus midis).
// Si la app pasa a segundo plano o se tapa la pantalla, queda en pausa (`interrumpido`) hasta que
// la persona toque para seguir.
// El audio se procesa en el celular: no se guarda ni se envía a ningún lado.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMicrofonoConRuido } from '../captura/useMicrofonoConRuido';
import { useAlOcultarse } from '../captura/usePantallaEnfocada';
import { crearRelojDeMuestras } from '../../../utils/musica/microfono/relojMuestras';
import { microfonoCaido } from '../../../utils/musica/microfono/microfono';
import { crearDetector, compararAcorde, compararNota } from '../../../utils/musica/deteccionSonido';
import { ruidoMedido } from '../../../utils/musica/microfono/ruidoAmbiente';
import { armarRecorrido, crearConfirmador, decidirTropiezo, enVentana, esperaLaPrimera, finDeVentana, olvidarTropiezo, resumir, MS_DESPUES } from '../../../utils/musica/ritmo/riff';

// Antes de la primera nota: tiempo para ver cómo se acercan las notas
const MS_ENTRADA = 2500;
// Después de volver atrás, cuánto antes de la nota se retoma (para verla venir)
const MS_ENTRADA_RETOMAR = 2000;
// Al reanudar tras una pausa, cuánto antes de donde se pausó se retoma (para ver venir las notas)
const MS_RETOMAR_PAUSA = 1500;
const MS_AVISO_RETROCESO = 1300; // Lo que se ve el aviso "volvamos" antes de retomar
const MS_RELOJ = 30;
const MS_CAMBIO_MICROFONO = 400; // Al volver de practicar, deja que la práctica suelte el micrófono
// Un rasgueo hace sonar las cuerdas de a una: se juntan las lecturas de los últimos ~600 ms
// (el detector rápido lee cada 75 ms)
const LECTURAS_RECIENTES = 8;
const juntar = (lecturas, campo) => lecturas.flatMap((l) => l[campo]);
const FASES_PAUSABLES = ['tocando', 'preparando', 'retrocediendo'];

// fase: 'listo' | 'preparando' (abriendo el micrófono) | 'tocando' | 'retrocediendo'
//   | 'practicando' (frenado: se practica `practica.nota` aparte, con su propio micrófono)
//   | 'pausado' (frenado donde estaba, sin micrófono: reanudar() sigue desde ahí) | 'terminado'
// tramo: { desde (ms del recorrido), inicio (Date.now() en que se pasa por `desde`) } para animar
// resultados: true / false / null por nota
export function useRiff(riff) {
  const recorrido = useMemo(() => armarRecorrido(riff), [riff]);
  const [fase, setFase] = useState('listo');
  const [tramo, setTramo] = useState(null);
  const [resultados, setResultados] = useState(() => recorrido.notas.map(() => null));
  const [retrocesos, setRetrocesos] = useState(0);
  // { nota, desde }: el acorde (o nota) que se practica y el índice desde donde se retoma
  const [practica, setPractica] = useState(null);
  // La pausa la puso la app (segundo plano u otra pantalla encima), no la persona
  const [interrumpido, setInterrumpido] = useState(false);

  // Cambian decenas de veces por segundo: no deben provocar renders
  const detector = useRef(null);
  const reloj = useRef(null); // { desde, inicio }: posición del recorrido = desde + (ahora - inicio)
  const marcas = useRef(recorrido.notas.map(() => null));
  const relojMicrofono = useRef(crearRelojDeMuestras());
  const volviendoA = useRef(0); // Durante 'retrocediendo': el índice desde donde se va a retomar
  const enMarcha = useRef(false);
  const esperando = useRef(false); // Frenado en la primera nota (ver esperaLaPrimera): el reloj no corre
  const recientes = useRef([]);
  // Cada nota tiene que sonar en lecturas seguidas para marcarse (ver LECTURAS_PARA_MARCAR)
  const confirmador = useRef(crearConfirmador());
  const practicaActual = useRef(null); // Lo mismo que `practica`, para no depender del render
  const esperaVolver = useRef(null); // El regreso de la práctica o de volver atrás, por si se para antes
  const desdePendiente = useRef(null); // Desde dónde arranca cuando el micrófono esté listo
  const retomarEn = useRef(null); // Desde dónde sigue al reanudar una pausa (ms del recorrido)
  const errores = useRef({}); // Por acorde o nota (ver claveDeNota)
  const retrocesosPorClave = useRef({});

  const posicion = (ahora = Date.now()) => (reloj.current ? reloj.current.desde + (ahora - reloj.current.inicio) : -Infinity);

  const publicar = () => setResultados([...marcas.current]);

  const suena = (nota, lectura) => (nota.tipo === 'acorde'
    ? compararAcorde(lectura.fundamentales, nota.midis, juntar(recientes.current, 'fundamentales'), juntar(recientes.current, 'armonicos')).correcta
    : compararNota(lectura.fundamentales, nota.midi).correcta);

  const procesarBuffer = ({ data, sampleRate, channels }) => {
    if (!detector.current) return;
    const crudo = new Float32Array(data);
    const canales = channels || 1;
    // Reloj del micrófono: las muestras recibidas (ver utils/relojMuestras.js)
    const { ahora } = relojMicrofono.current.agregar(crudo.length / canales, sampleRate, Date.now());

    const lectura = detector.current.agregarBuffer(crudo, canales, sampleRate, ahora);
    if (!lectura) return;
    recientes.current.push({ fundamentales: lectura.fundamentales || [], armonicos: lectura.armonicos || [] });
    if (recientes.current.length > LECTURAS_RECIENTES) recientes.current.shift();
    if (!enMarcha.current || !lectura.fundamentales?.length) {
      // Una lectura sin sonido corta las seguidas
      confirmador.current.agregar([]);
      return;
    }

    // Frenado en la primera: solo se escucha esa y, al sonar bien, el recorrido sigue desde ella
    if (esperando.current) {
      const primera = recorrido.notas[0];
      if (!confirmador.current.agregar(suena(primera, lectura) ? [0] : []).length) return;
      marcas.current[0] = true;
      publicar();
      arrancarDesde(primera.t);
      return;
    }

    // ¿La nota que suena es la de alguna nota que está pasando por la línea?
    const t = posicion(ahora);
    const sonando = [];
    recorrido.notas.forEach((nota, i) => {
      if (marcas.current[i] !== null || !enVentana(nota, t)) return;
      if (suena(nota, lectura)) sonando.push(i);
    });
    const confirmadas = confirmador.current.agregar(sonando);
    confirmadas.forEach((i) => {
      marcas.current[i] = true;
    });
    if (confirmadas.length) publicar();
  };

  // Mientras se practica aparte, la práctica usa su propio micrófono.
  // Si no hay una medición del ruido vigente, antes de 'escuchando' pasa por 'midiendo'.
  const estado = useMicrofonoConRuido(procesarBuffer, fase !== 'listo' && fase !== 'terminado' && fase !== 'practicando' && fase !== 'pausado');

  const arrancarDesde = (desde) => {
    esperando.current = false;
    reloj.current = { desde, inicio: Date.now() };
    enMarcha.current = true;
    setTramo({ ...reloj.current });
    setFase('tocando');
  };

  // El objetivo del detector no importa: se usan las notas oídas (fundamentales) de cada lectura.
  // Toma lo último medido del ruido del lugar.
  const nuevoDetector = () => {
    const primera = recorrido.notas[0];
    return crearDetector({ tipo: 'nota', nombre: '', posiciones: [], midis: [primera.midi ?? primera.midis[0]] }, { ruido: ruidoMedido(), rapido: true });
  };

  // Abre el micrófono de cero y arranca desde `desde` (ms del recorrido) cuando escuche
  const preparar = (desde) => {
    detector.current = nuevoDetector();
    recientes.current = [];
    confirmador.current.reiniciar();
    relojMicrofono.current.reiniciar();
    reloj.current = null;
    enMarcha.current = false;
    esperando.current = false;
    desdePendiente.current = desde;
    setFase('preparando');
  };

  const empezar = () => {
    marcas.current = recorrido.notas.map(() => null);
    publicar();
    setRetrocesos(0);
    practicaActual.current = null;
    setPractica(null);
    errores.current = {};
    retrocesosPorClave.current = {};
    setInterrumpido(false);
    preparar(-MS_ENTRADA);
  };

  // Desde ahí se vuelve a tocar: se borran los resultados
  const borrarDesde = (indice) => {
    for (let i = indice; i < marcas.current.length; i++) marcas.current[i] = null;
    publicar();
  };

  // Queda quieto en `enPantalla`, sin micrófono, para después seguir desde `retomar`
  const quedarEnPausa = (enPantalla, retomar) => {
    esperando.current = false;
    retomarEn.current = retomar;
    enMarcha.current = false;
    detector.current = null;
    reloj.current = null;
    setTramo({ desde: enPantalla, inicio: null });
    setFase('pausado');
  };

  // Termina la práctica (bien hecha o salteada) y vuelve a donde estaba, con tiempo para verlo venir
  const volverDePracticar = () => {
    // Puede llegar dos veces (el botón y el regreso automático): solo cuenta la primera
    const actual = practicaActual.current;
    if (!actual) return;
    practicaActual.current = null;
    olvidarTropiezo(actual.nota, errores.current, retrocesosPorClave.current);
    const desde = recorrido.notas[actual.desde].t - MS_ENTRADA;
    setPractica(null);
    esperaVolver.current = setTimeout(() => {
      if (!estaOculta()) {
        preparar(desde);
        return;
      }
      // La app se fue justo al volver de practicar: espera a que la persona toque
      quedarEnPausa(desde, desde);
      setInterrumpido(true);
    }, MS_CAMBIO_MICROFONO);
  };

  // Frena donde está, sin perder los aciertos: reanudar() sigue desde ahí. Solo en pleno riff (o
  // abriendo el micrófono, o en el aviso de "volvamos"). Devuelve true si quedó en pausa.
  const pausar = () => {
    if (!FASES_PAUSABLES.includes(fase)) return false;
    clearTimeout(esperaVolver.current);
    if (fase === 'retrocediendo') {
      // Se hace ya el regreso que estaba por hacer
      borrarDesde(volviendoA.current);
      const desde = recorrido.notas[volviendoA.current].t - MS_ENTRADA_RETOMAR;
      quedarEnPausa(desde, desde);
    } else if (fase === 'tocando') {
      // Frenado en la primera nota el reloj no corre: la posición es la de esa nota
      const t = esperando.current ? recorrido.notas[0].t : posicion();
      quedarEnPausa(t, t - MS_RETOMAR_PAUSA);
    } else {
      const t = desdePendiente.current ?? -MS_ENTRADA;
      quedarEnPausa(t, t);
    }
    return true;
  };

  const reanudar = () => {
    if (fase !== 'pausado') return;
    setInterrumpido(false);
    preparar(retomarEn.current ?? -MS_ENTRADA);
  };

  const estaOculta = useAlOcultarse(() => {
    // Sin micrófono no hay nada corriendo (por ejemplo, mientras el celular muestra el cartel del permiso)
    if (fase === 'preparando' && microfonoCaido(estado)) return;
    if (pausar()) setInterrumpido(true);
  });

  const detener = () => {
    clearTimeout(esperaVolver.current);
    enMarcha.current = false;
    esperando.current = false;
    detector.current = null;
    reloj.current = null;
    setTramo(null);
    practicaActual.current = null;
    setPractica(null);
    setInterrumpido(false);
    setFase('listo');
  };

  useEffect(() => () => clearTimeout(esperaVolver.current), []);

  // Cuando el micrófono ya escucha, arranca el recorrido
  useEffect(() => {
    if (fase !== 'preparando' || estado !== 'escuchando') return;
    // El ruido pudo medirse recién, mientras se esperaba el micrófono (antes de arrancar o al dar el permiso)
    detector.current = nuevoDetector();
    recientes.current = [];
    confirmador.current.reiniciar();
    arrancarDesde(desdePendiente.current ?? -MS_ENTRADA);
  }, [fase, estado]);

  // Las notas que pasaron sin sonar son errores; si hay muchos, se vuelve atrás
  useEffect(() => {
    if (fase !== 'tocando') return undefined;
    const intervalo = setInterval(() => {
      const t = posicion();
      if (esperaLaPrimera(recorrido.notas, marcas.current, t)) {
        esperando.current = true;
        reloj.current = null;
        setTramo({ desde: recorrido.notas[0].t, inicio: null }); // Quieto con la primera nota en la línea
        return;
      }
      const nuevosErrores = [];
      recorrido.notas.forEach((nota, i) => {
        if (marcas.current[i] === null && t > finDeVentana(nota)) {
          marcas.current[i] = false;
          nuevosErrores.push(i);
        }
      });
      if (nuevosErrores.length) {
        publicar();
        const tropiezo = decidirTropiezo(recorrido.notas, marcas.current, nuevosErrores, errores.current, retrocesosPorClave.current);
        if (tropiezo) {
          const volverA = tropiezo.desde;
          enMarcha.current = false;
          setTramo({ desde: t, inicio: null }); // Quieto donde quedó
          if (tropiezo.accion === 'practicar') {
            borrarDesde(volverA);
            // Se suelta el micrófono para que lo use la práctica
            detector.current = null;
            reloj.current = null;
            practicaActual.current = { nota: tropiezo.nota, desde: volverA };
            setPractica(practicaActual.current);
            setFase('practicando');
            return;
          }
          setRetrocesos((r) => r + 1);
          volviendoA.current = volverA;
          setFase('retrocediendo');
          esperaVolver.current = setTimeout(() => {
            // Los rojos quedan a la vista mientras dura el aviso y se limpian al retomar
            if (!reloj.current) return;
            borrarDesde(volverA);
            arrancarDesde(recorrido.notas[volverA].t - MS_ENTRADA_RETOMAR);
          }, MS_AVISO_RETROCESO);
          return;
        }
      }
      if (t > recorrido.duracion + MS_DESPUES) {
        enMarcha.current = false;
        detector.current = null;
        setFase('terminado');
      }
    }, MS_RELOJ);
    return () => clearInterval(intervalo);
  }, [fase, recorrido]);

  const resumen = useMemo(() => resumir(resultados), [resultados]);
  return { fase, estado, interrumpido, empezar, detener, pausar, reanudar, recorrido, tramo, resultados, resumen, retrocesos, practica, volverDePracticar };
}
