// Archivo: src/components/leccion/pasos/CancionStep.js
// La clase de canción al final de un curso, con el mismo formato que la sección Canciones:
// - fase 'aprender' (anteúltima clase): cada acorde y después los cambios entre acordes.
// - fase 'tocar' (última clase): la canción a tempo, con los acordes avanzando por el mástil.
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/Button';
import { EstadoError } from '../../ui/estados/EstadoError';
import { PracticaConDeteccion } from '../practica/PracticaConDeteccion';
import { RiffStep } from './RiffStep';
import { useCancion, mensajeError } from '../../../hooks/useConsultas';
import { aprendizajeDeCancion, conRasgueo, riffDeCancion } from '../../../utils/canciones';
import { opcionesConEscalon } from '../../../utils/musica/ritmo/riff';

// `bpm`, `rasgueo` y `vueltas` (opcionales) pisan el tempo, el rasgueo y cuántas veces se toca. Con `escalon` (0 a 1) se puede practicar más lento
// (siempre se empieza a velocidad original), pero la clase solo se aprueba a velocidad original.
export function CancionStep({ cancionId, fase, bpm, rasgueo, escalon, vueltas, onBack, onFinish, finishing }) {
  const consulta = useCancion(cancionId);
  // La canción se fija con la primera que haya (aunque sea la guardada): una respuesta posterior no
  // cambia el ejercicio a mitad; lo nuevo se ve la próxima vez
  const [fijada, setFijada] = useState(null);
  if (consulta.data && fijada?.cancionId !== cancionId) {
    setFijada({ cancionId, datos: consulta.data });
  }
  const cancionBase = fijada?.cancionId === cancionId ? fijada.datos : consulta.data;
  const cancion = useMemo(() => {
    if (!cancionBase) return cancionBase;
    const conTempo = bpm ? { ...cancionBase, bpm } : cancionBase;
    return rasgueo ? conRasgueo(conTempo, rasgueo) : conTempo;
  }, [cancionBase, bpm, rasgueo]);
  const [velocidad, setVelocidad] = useState(1);
  // 0 = los acordes, 1 = los cambios
  const [paso, setPaso] = useState(0);
  const aprendizaje = useMemo(() => (cancion && fase === 'aprender' ? aprendizajeDeCancion(cancion) : null), [cancion, fase]);
  const riff = useMemo(() => {
    if (!cancion || fase !== 'tocar') return null;
    const base = riffDeCancion(cancion, velocidad);
    return vueltas ? { ...base, vueltas } : base;
  }, [cancion, fase, velocidad, vueltas]);

  if (!cancion) {
    return (
      <View style={styles.centro}>
        {consulta.isLoading
          ? <ActivityIndicator color="#fff" size="large" />
          : <EstadoError mensaje={mensajeError(consulta) || 'No encontramos la canción de esta clase.'} onReintentar={() => consulta.refetch()} reintentando={consulta.isFetching} />}
        {!consulta.isLoading && onBack ? <Button title="Atrás" icono="volver" variant="secondary" onPress={onBack} /> : null}
      </View>
    );
  }

  if (fase === 'tocar') {
    return (
      <RiffStep
        key={velocidad}
        riff={riff}
        onBack={onBack}
        onFinish={onFinish}
        finishing={finishing}
        autoTerminar
        {...(escalon ? { velocidad, velocidades: opcionesConEscalon(escalon), onCambiarVelocidad: setVelocidad, velocidadParaAprobar: 1 } : {})}
      />
    );
  }

  // "Saltear" saltea la clase entera, igual que en el resto de las lecciones
  // Una canción de un solo acorde no tiene cambios que practicar: al terminar los acordes se termina la clase
  const sinCambios = aprendizaje.cambios.length === 0;
  const alTerminarAcordes = (opciones) => (opciones?.omitida || sinCambios ? onFinish(opciones) : setPaso(1));
  if (paso === 0) {
    return (
      <PracticaConDeteccion
        key="acordes"
        secuencia={aprendizaje.acordes}
        soloEnsenar
        onBack={onBack}
        onFinish={alTerminarAcordes}
        finishing={finishing}
        textoFinal={sinCambios ? undefined : 'Siguiente: los cambios →'}
        autoTerminar={sinCambios}
      />
    );
  }
  return (
    <PracticaConDeteccion
      key="cambios"
      secuencia={aprendizaje.cambios}
      soloEnsenar
      onBack={() => setPaso(0)}
      onFinish={onFinish}
      finishing={finishing}
      autoTerminar
    />
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
});
