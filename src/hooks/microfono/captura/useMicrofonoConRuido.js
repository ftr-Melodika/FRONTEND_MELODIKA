// Archivo: src/hooks/microfono/captura/useMicrofonoConRuido.js
// Como useMicrofono, para los ejercicios que descuentan el ruido del lugar: si al abrir el micrófono
// no hay una medición vigente (ver utils/ruidoAmbiente.js), primero mide un momento en silencio.
// Mientras tanto el estado es 'midiendo' y no llega audio a `onBuffer`; recién después pasa a
// 'escuchando'. Es el mismo micrófono: nunca hay dos abiertos.
// El audio se procesa en el celular: no se guarda ni se envía a ningún lado.
import { useEffect, useRef, useState } from 'react';
import { useMicrofono } from './useMicrofono';
import { ruidoMedido } from '../../../utils/musica/microfono/ruidoAmbiente';
import { crearMedicionPrevia } from '../../../utils/musica/microfono/medicionPrevia';

export function useMicrofonoConRuido(onBuffer, activo = true) {
  // 'pendiente' (todavía no llegó audio) | 'midiendo' | 'lista'
  const [paso, setPaso] = useState('pendiente');
  const pasoActual = useRef('pendiente');
  const medicion = useRef(null);

  const cambiar = (nuevo) => {
    pasoActual.current = nuevo;
    setPaso(nuevo);
  };

  const estado = useMicrofono((buffer) => {
    if (pasoActual.current === 'pendiente') {
      if (ruidoMedido()) cambiar('lista');
      else {
        medicion.current = crearMedicionPrevia();
        cambiar('midiendo');
      }
    }
    if (pasoActual.current === 'midiendo') {
      const { data, sampleRate, channels } = buffer;
      if (medicion.current.agregarBuffer(new Float32Array(data), channels || 1, sampleRate, Date.now())) cambiar('lista');
      return;
    }
    onBuffer(buffer);
  }, activo);

  // Cada vez que el micrófono se cierra se vuelve a decidir al abrirlo
  useEffect(() => {
    if (estado === 'escuchando') return;
    medicion.current = null;
    cambiar('pendiente');
  }, [estado]);

  if (estado !== 'escuchando') return estado;
  if (paso === 'lista') return 'escuchando';
  return paso === 'midiendo' ? 'midiendo' : 'iniciando';
}
