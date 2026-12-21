// Archivo: src/hooks/microfono/captura/useRuidoAmbiente.js
// Mide el ruido del lugar mientras el alumno no está tocando (en una lección: leyendo la teoría,
// antes de empezar una práctica, con la pausa abierta) y lo guarda en memoria (ver
// utils/ruidoAmbiente.js). Así, cuando empieza a tocar, el detector ya sabe cuánto ruido hay.
// En los menús no se mide: si falta una medición, se hace antes del ejercicio (ver useMicrofonoConRuido).
// Nunca pide el permiso: solo mide si ya está dado.
// No muestra nada: es una medición silenciosa. El audio se procesa en el celular, no se guarda ni se envía.
//
// useVencimientoRuido (abajo) es global: la medición vence si la app estuvo un buen rato en segundo plano.
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { getRecordingPermissionsAsync } from 'expo-audio';
import { useMicrofono } from './useMicrofono';
import { crearMedidorRuido } from '../../../utils/musica/deteccionSonido';
import { guardarRuido, ruidoMedido, salirDePrimerPlano, volverAPrimerPlano } from '../../../utils/musica/microfono/ruidoAmbiente';

// Al volver de una práctica, deja que ella suelte el micrófono antes de abrirlo acá
const MS_ANTES_DE_ABRIR = 400;
// Sin permiso todavía: cada tanto se vuelve a mirar, por si lo dio desde la ventana o los ajustes
const MS_REVISAR_PERMISO = 3000;
const MS_ENTRE_GUARDADOS = 1000;

// Con medicionInicial es la medición de la ventana del permiso (ver MedicionRuidoInicial)
export function useRuidoAmbiente(medir, { medicionInicial = false } = {}) {
  const [abierto, setAbierto] = useState(false);
  const medidor = useRef(null);
  const ultimoGuardado = useRef(0);
  const ultimaLectura = useRef(0); // Cuándo llegó el último audio: es la hora de la medición

  useEffect(() => {
    if (!medir) {
      setAbierto(false);
      return undefined;
    }
    let cancelado = false;
    let espera;
    const abrirSiHayPermiso = async () => {
      const permiso = await getRecordingPermissionsAsync().catch(() => null);
      if (cancelado) return;
      if (permiso?.granted) setAbierto(true);
      else espera = setTimeout(abrirSiHayPermiso, MS_REVISAR_PERMISO);
    };
    espera = setTimeout(abrirSiHayPermiso, MS_ANTES_DE_ABRIR);
    return () => {
      cancelado = true;
      clearTimeout(espera);
    };
  }, [medir]);

  // Con `medir` en false se suelta el micrófono en el acto, antes de que otro lo abra
  const escuchando = medir && abierto;

  // Solo se guarda lo escuchado de verdad, con la hora en que se escuchó: volver a guardar lo
  // precargado le renovaría el vencimiento sin haber medido nada
  const guardarMedido = () => {
    const ruido = medidor.current?.ruidoRenovado();
    if (ruido) guardarRuido(ruido, ultimaLectura.current);
  };

  // Cada vez que se abre arranca desde lo que siga vigente, para no perder lo ya aprendido
  useEffect(() => {
    if (!escuchando) return undefined;
    medidor.current = crearMedidorRuido({ ruido: ruidoMedido() });
    return () => {
      guardarMedido();
      medidor.current = null;
    };
  }, [escuchando]);

  const procesarBuffer = ({ data, sampleRate, channels }) => {
    if (!medidor.current) return;
    const ahora = Date.now();
    medidor.current.agregarBuffer(new Float32Array(data), channels || 1, sampleRate, ahora);
    ultimaLectura.current = ahora;
    if (ahora - ultimoGuardado.current < MS_ENTRE_GUARDADOS) return;
    if (!medidor.current.ruidoRenovado()) return;
    ultimoGuardado.current = ahora;
    guardarMedido();
  };

  const estado = useMicrofono(procesarBuffer, escuchando, { medicionInicial });

  // Al reabrirse (volvió de segundo plano o de otra pantalla) lo anterior pudo haber vencido
  useEffect(() => {
    if (estado !== 'iniciando' || !medidor.current) return;
    guardarMedido();
    medidor.current = crearMedidorRuido({ ruido: ruidoMedido() });
  }, [estado]);
}

// Avisa a utils/ruidoAmbiente.js cuándo la app sale y vuelve del segundo plano: si estuvo afuera más de
// ~60 s, la medición vence y se mide de nuevo antes del próximo ejercicio. Se usa una sola vez, arriba de
// todo (en PermisoMicrofonoProvider), para que valga en cualquier pantalla.
export function useVencimientoRuido() {
  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') volverAPrimerPlano();
      else salirDePrimerPlano();
    });
    return () => suscripcion.remove();
  }, []);
}
