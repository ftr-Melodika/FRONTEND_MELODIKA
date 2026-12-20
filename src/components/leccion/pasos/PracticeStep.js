// Archivo: src/components/leccion/pasos/PracticeStep.js
import { useMemo, useState } from 'react';
import { PasoContenido, PasoLayout } from './PasoLayout';
import { BotonAtras, BotonesPaso, BotonPrincipal, TEXTO_TERMINAR } from './BotonesPaso';
import { GuitarNeck } from '../mastil/GuitarNeck';
import { PracticaConDeteccion } from '../practica/PracticaConDeteccion';
import { obtenerSecuencia } from '../../../utils/musica/deteccionSonido';
import { obtenerAfinacion, obtenerCancion, obtenerQuiz } from '../../../utils/leccion/actividades';
import { CancionStep } from './CancionStep';
import { QuizStep } from './QuizStep';
import { AfinacionStep } from './AfinacionStep';
import { RitmoStep } from './RitmoStep';
import { obtenerRitmo } from '../../../utils/musica/ritmo/ritmo';
import { RiffStep } from './RiffStep';
import { obtenerRiff, opcionesConEscalon, velocidadesDeClase } from '../../../utils/musica/ritmo/riff';
import { obtenerConsignas, resolverNotasAlAzar } from '../../../utils/leccion/consignas';
import { ConsignasStep } from './ConsignasStep';
import { practicaEscucha } from '../../../utils/musica/microfono/practicaEscucha';
import { usePedirMicrofono } from '../../../hooks/microfono/usePedirMicrofono';

const TEXTO_SIGUIENTE = 'Siguiente →';

// Práctica de una lección que no permite detección, por no indicar qué tocar
function PracticaLibre({ onBack, onFinish, finishing, leccion, textoFinal }) {
  return (
    <PasoLayout>
      <PasoContenido>
        <GuitarNeck targetNumber={leccion.trasteObjetivo} cuerda={leccion.cuerda} dotLeft={leccion.dotLeft} dotBottom={leccion.dotBottom} />
      </PasoContenido>
      <BotonesPaso>
        <BotonAtras onPress={onBack} />
        <BotonPrincipal title={textoFinal} onPress={() => onFinish()} loading={finishing} />
      </BotonesPaso>
    </PasoLayout>
  );
}

// Una sola práctica: un quiz, afinar la guitarra, un ritmo, una canción o tocar una o varias notas
function PracticaUnica({ onBack, onFinish, finishing, hayMas, leccion: leccionOriginal }) {
  // Las notas al azar se arman una vez, al entrar a la práctica
  const leccion = useMemo(() => resolverNotasAlAzar(leccionOriginal), [leccionOriginal]);
  // Si falta el permiso, se pide al empezar esta práctica y solo si escucha: en una clase con varias
  // consignas, las preguntas no lo piden
  usePedirMicrofono(practicaEscucha(leccionOriginal));
  const quiz = useMemo(() => obtenerQuiz(leccion), [leccion]);
  const afinacion = useMemo(() => obtenerAfinacion(leccion), [leccion]);
  const secuencia = useMemo(() => obtenerSecuencia(leccion), [leccion]);
  const ritmo = useMemo(() => obtenerRitmo(leccion), [leccion]);
  // Un riff o melodía con ritmo (secuencia con `tempo`) se toca directo a tempo
  // Con qué velocidad arranca y cuál aprueba lo dicen los datos de la clase (ver velocidadesDeClase)
  const { escalon, inicial, paraAprobar } = velocidadesDeClase(leccion.practica?.tempo);
  const [velocidad, setVelocidad] = useState(inicial);
  const riff = useMemo(() => obtenerRiff(leccion, velocidad), [leccion, velocidad]);

  const cancion = useMemo(() => obtenerCancion(leccion), [leccion]);
  // Con más consignas por delante, el botón final pasa a la siguiente en vez de prometer terminar la clase
  const textoFinal = hayMas ? TEXTO_SIGUIENTE : TEXTO_TERMINAR;

  if (cancion) return <CancionStep cancionId={cancion.cancionId} fase={cancion.fase} bpm={cancion.bpm} rasgueo={cancion.rasgueo} escalon={cancion.escalon} vueltas={cancion.vueltas} onBack={onBack} onFinish={onFinish} finishing={finishing} />;
  if (ritmo) return <RitmoStep ritmo={ritmo} onBack={onBack} onFinish={onFinish} finishing={finishing} hayMas={hayMas} autoTerminar />;
  if (quiz) return <QuizStep quiz={quiz} onBack={onBack} onFinish={onFinish} finishing={finishing} textoFinal={textoFinal} autoTerminar />;
  if (afinacion) return <AfinacionStep afinacion={afinacion} onBack={onBack} onFinish={onFinish} finishing={finishing} textoFinal={textoFinal} autoTerminar />;
  // Se separan porque el hook del micrófono solo debe existir si hay algo que detectar
  if (!secuencia) return <PracticaLibre onBack={onBack} onFinish={onFinish} finishing={finishing} leccion={leccion} textoFinal={textoFinal} />;
  // La clase a tiempo no repite el aprender: arranca directo con el mástil en movimiento
  if (riff) {
    return (
      <RiffStep
        key={velocidad}
        riff={riff}
        onBack={onBack}
        onFinish={onFinish}
        finishing={finishing}
        textoFinal={textoFinal}
        autoTerminar
        {...(escalon ? { velocidad, velocidades: opcionesConEscalon(escalon), onCambiarVelocidad: setVelocidad, velocidadParaAprobar: paraAprobar } : {})}
      />
    );
  }
  return <PracticaConDeteccion onBack={onBack} onFinish={onFinish} finishing={finishing} secuencia={secuencia} textoFinal={textoFinal} autoTerminar />;
}

// La práctica de una lección: una sola, o varias consignas seguidas (practica.tipo = 'consignas').
// `onInstruccion` avisa el texto de la consigna actual para la barra lateral.
// Al cambiar `reinicio` empieza de cero la práctica actual, sin volver a la primera consigna.
export function PracticeStep({ onBack, onFinish, finishing, leccion, onInstruccion, reinicio = 0 }) {
  const consignas = useMemo(() => obtenerConsignas(leccion), [leccion]);
  if (!consignas) return <PracticaUnica key={reinicio} onBack={onBack} onFinish={onFinish} finishing={finishing} leccion={leccion} />;
  return (
    <ConsignasStep
      consignas={consignas}
      renderPractica={(consigna, props) => <PracticaUnica leccion={consigna} {...props} />}
      onBack={onBack}
      onFinish={onFinish}
      finishing={finishing}
      onInstruccion={onInstruccion}
      reinicio={reinicio}
    />
  );
}
